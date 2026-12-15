const { appendFileSync } = require('node:fs');
const { setTimeout: sleep } = require('node:timers/promises');

function httpsUrl(value, name) {
  const url = new URL(value);
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.username || url.password || url.search || url.hash) {
    throw new Error(`${name} must be an HTTPS or HTTP URL without credentials, query, or fragment`);
  }
  return url;
}

async function waitForReady(url, revision) {
  const started = Date.now();
  const deadline = Date.now() + 10 * 60 * 1000;
  let attempt = 0;
  console.info('[deploy] Waiting for frontend readiness', { revision, timeoutSeconds: 600 });
  while (Date.now() < deadline) {
    attempt += 1;
    try {
      const response = await fetch(url, {
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      });
      console.info('[deploy] Readiness response', {
        attempt,
        httpStatus: response.status,
        elapsedSeconds: Math.round((Date.now() - started) / 1000),
      });
      if (response.ok) {
        const body = await response.json();
        console.info('[deploy] Readiness checks', {
          attempt,
          ready: body.status === 'ready',
          revisionMatches: body.revision === revision,
        });
        if (body.status === 'ready' && body.revision === revision) {
          console.info('[deploy] Frontend revision is ready', { revision, attempt });
          return;
        }
      }
    } catch (error) {
      console.warn('[deploy] Readiness request or JSON parsing failed; retrying', {
        attempt,
        errorType: error?.name,
        networkCode: error?.cause?.code,
      });
    }
    await sleep(10000);
  }
  throw new Error(`Frontend revision ${revision} did not become ready within 10 minutes`);
}

async function deploy() {
  const {
    DOKPLOY_URL,
    DOKPLOY_APPLICATION_ID,
    DOKPLOY_API_KEY,
    IMAGE,
    FRONTEND_HEALTH_URL,
    GITHUB_SHA,
  } = process.env;
  for (const key of [
    'DOKPLOY_URL',
    'DOKPLOY_APPLICATION_ID',
    'DOKPLOY_API_KEY',
    'IMAGE',
    'FRONTEND_HEALTH_URL',
    'GITHUB_SHA',
  ]) {
    if (!process.env[key]?.trim()) throw new Error(`Missing ${key}`);
  }
  const base = httpsUrl(DOKPLOY_URL, 'DOKPLOY_URL');
  const health = httpsUrl(FRONTEND_HEALTH_URL, 'FRONTEND_HEALTH_URL');
  if (!health.pathname.endsWith('/api/health')) {
    throw new Error('FRONTEND_HEALTH_URL must point to /api/health');
  }
  console.info('[deploy] Configuration validated', { revision: GITHUB_SHA });
  const api = `${base.href.replace(/\/$/, '')}/api`;
  for (const [method, body] of [
    ['application.update', { applicationId: DOKPLOY_APPLICATION_ID, sourceType: 'docker', dockerImage: IMAGE }],
    ['application.deploy', { applicationId: DOKPLOY_APPLICATION_ID }],
  ]) {
    const started = Date.now();
    console.info('[deploy] Sending Dokploy request', { method });
    let response;
    try {
      response = await fetch(`${api}/${method}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': DOKPLOY_API_KEY },
        body: JSON.stringify(body),
        redirect: 'error',
        signal: AbortSignal.timeout(30000),
      });
    } catch (error) {
      console.error('[deploy] Dokploy request failed', {
        method,
        errorType: error?.name,
        networkCode: error?.cause?.code,
        elapsedMs: Date.now() - started,
      });
      throw new Error(`${method} request failed`);
    }
    console.info('[deploy] Dokploy response', {
      method,
      httpStatus: response.status,
      elapsedMs: Date.now() - started,
    });
    if (!response.ok) throw new Error(`${method} failed: HTTP ${response.status}`);
  }
  await waitForReady(health, GITHUB_SHA);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `Frontend revision ${GITHUB_SHA} is ready. Image: ${IMAGE}\n`
    );
  }
  console.info('[deploy] Deployment verified and summary written');
}

module.exports = { deploy, waitForReady, httpsUrl };
if (require.main === module) {
  deploy().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
