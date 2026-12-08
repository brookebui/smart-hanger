import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 1024) {
      request.resume();
      throw new RequestError(413, 'Request is too large.');
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new RequestError(400, 'Send a valid JSON body.');
  }
}

export function createDisplayServer({ token, deviceId, functionName, successCode, hangerArguments }, fetchParticle = fetch) {
  return createServer({ requestTimeout: 15_000 }, async (request, response) => {
    function send(status, body) {
      if (response.destroyed) return;
      response.writeHead(status, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      });
      response.end(JSON.stringify(body));
    }

    if (request.url === '/health' && request.method === 'GET') {
      send(200, { ok: true });
      return;
    }
    if (request.url !== '/api/hangers/flash') {
      send(404, { error: 'Route not found.' });
      return;
    }
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      send(405, { error: 'Use POST for this endpoint.' });
      return;
    }
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      send(415, { error: 'Send an application/json body.' });
      return;
    }

    try {
      const body = await readBody(request);
      if (typeof body?.hangerId !== 'string' || !Object.hasOwn(hangerArguments, body.hangerId)) {
        throw new RequestError(400, 'This hanger has no display command configured.');
      }

      const result = await fetchParticle(`https://api.particle.io/v1/devices/${deviceId}/${functionName}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: new URLSearchParams({ arg: hangerArguments[body.hangerId] }),
        redirect: 'error',
        signal: AbortSignal.timeout(12_000),
      });
      if (!result.ok) {
        await result.body?.cancel();
        const message = result.status === 408 || result.status === 504
          ? 'The Photon did not respond. Check that it is online.'
          : 'Particle rejected the display command. Check the device and cloud function configuration.';
        throw new RequestError(502, message);
      }

      const reply = await result.json();
      if (reply?.return_value !== successCode) {
        throw new RequestError(502, 'The firmware did not acknowledge the flash command.');
      }

      send(200, { ok: true });
    } catch (error) {
      if (error instanceof RequestError) {
        send(error.status, { error: error.message });
      } else if (error?.name === 'TimeoutError') {
        send(504, { error: 'The Photon did not respond. Check that it is online.' });
      } else {
        send(502, { error: 'Could not reach the display through Particle Cloud.' });
      }
    }
  });
}

function loadConfig(env) {
  const token = env.PARTICLE_ACCESS_TOKEN?.trim();
  const deviceId = env.PARTICLE_DEVICE_ID?.trim();
  const functionName = env.PARTICLE_FLASH_FUNCTION?.trim();
  const firmwareCode = env.PARTICLE_FLASH_SUCCESS_CODE?.trim();
  const successCode = Number(firmwareCode);
  if (!token || !/^[a-f0-9]{24}$/i.test(deviceId ?? '') || !/^[a-z0-9_-]{1,64}$/i.test(functionName ?? '')) {
    throw new Error('Set PARTICLE_ACCESS_TOKEN, PARTICLE_DEVICE_ID, and PARTICLE_FLASH_FUNCTION in backend/.env.local.');
  }
  if (!/^-?\d+$/.test(firmwareCode ?? '') || !Number.isSafeInteger(successCode)) {
    throw new Error('Set PARTICLE_FLASH_SUCCESS_CODE to the integer returned by the firmware on success.');
  }

  let hangerArguments;
  try {
    hangerArguments = JSON.parse(env.PARTICLE_HANGER_ARGUMENTS ?? '');
  } catch {
    throw new Error('Set PARTICLE_HANGER_ARGUMENTS to a JSON object mapping hanger IDs to firmware arguments.');
  }
  if (!hangerArguments || typeof hangerArguments !== 'object' || Array.isArray(hangerArguments)
      || Object.keys(hangerArguments).length === 0
      || Object.values(hangerArguments).some((value) => typeof value !== 'string')) {
    throw new Error('PARTICLE_HANGER_ARGUMENTS must map at least one hanger ID to a string.');
  }

  return { token, deviceId, functionName, successCode, hangerArguments };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const host = process.env.HOST || '127.0.0.1';
    const port = Number(process.env.PORT || 8787);
    createDisplayServer(loadConfig(process.env)).listen(port, host, () => {
      console.log(`Display backend listening on http://${host}:${port}`);
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
