import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';

import { createDisplayServer } from './server.mjs';

const config = {
  token: 'test-token',
  deviceId: '0123456789abcdef01234567',
  functionName: 'flashDisplay',
  successCode: 1,
  hangerArguments: { 'Hanger 1': 'blue' },
};

async function runWithServer(t, fetchParticle) {
  const server = createDisplayServer(config, fetchParticle).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/hangers/flash`;

  return (body) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('calls the configured Photon function with the mapped color', async (t) => {
  const post = await runWithServer(t, async (url, options) => {
    assert.equal(url, `https://api.particle.io/v1/devices/${config.deviceId}/flashDisplay`);
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    assert.equal(options.body.toString(), 'arg=blue');
    return Response.json({ return_value: 1 });
  });

  const result = await post({ hangerId: 'Hanger 1', arg: 'untrusted' });
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { ok: true });
});

test('rejects an unmapped hanger before calling Particle', async (t) => {
  let calls = 0;
  const post = await runWithServer(t, async () => {
    calls += 1;
    return Response.json({ return_value: 1 });
  });

  const result = await post({ hangerId: 'toString' });
  assert.equal(result.status, 400);
  assert.equal(calls, 0);
});

test('rejects a firmware return code that differs from the success code', async (t) => {
  const post = await runWithServer(t, async () => Response.json({ return_value: -1 }));

  const result = await post({ hangerId: 'Hanger 1' });
  assert.equal(result.status, 502);
  assert.match((await result.json()).error, /did not acknowledge/);
});

test('reports a Particle timeout without exposing upstream response details', async (t) => {
  const post = await runWithServer(t, async () => new Response('upstream details', { status: 408 }));

  const result = await post({ hangerId: 'Hanger 1' });
  assert.equal(result.status, 502);
  assert.match((await result.json()).error, /Check that it is online/);
});
