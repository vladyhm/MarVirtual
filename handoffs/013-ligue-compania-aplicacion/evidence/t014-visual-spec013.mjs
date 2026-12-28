import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const reportPath = resolve(here, 'T014-visual-dev-attempt03.json');
const allowedEndpoints = [
  'GET /api/RAG-MarVirtual/catalog/summary',
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/conversations/open',
  'POST /api/RAG-MarVirtual/context/clear',
  'POST /api/RAG-MarVirtual/company-application-link/v1/companies/search',
  'POST /api/RAG-MarVirtual/company-application-link/v1/applications/search',
];
const result = { caseId:'T014', producer:'Development', state:'NOT_RUN', url:'http://localhost:4200/administracion-accesos', observations:[] };
try {
  const session = await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints }, async (page) => {
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByRole('heading', { name:'Asistente para acceso a los sistemas' }).waitFor();
    await page.waitForLoadState('networkidle', { timeout:10000 }).catch(() => undefined);
    await page.evaluate(() => document.fonts.ready);
    for (const viewport of [{ name:'desktop', width:1440, height:900 }, { name:'mobile', width:390, height:844 }]) {
      await page.setViewportSize({ width:viewport.width, height:viewport.height });
      await page.waitForTimeout(250);
      const idleButton = page.getByRole('button', { name:'Vincular compañía con aplicación' });
      await idleButton.waitFor({ state:'visible' });
      await page.keyboard.press('Tab');
      await idleButton.focus();
      const idleStyle = await idleButton.evaluate((el) => {
        const s = getComputedStyle(el); const r = el.getBoundingClientRect();
        const company=el.closest('.entity-card'); const companyRect=company.getBoundingClientRect();
        const root=getComputedStyle(document.documentElement);
        return { className:el.className, background:s.backgroundColor, color:s.color, fontFamily:s.fontFamily, fontSize:s.fontSize, outlineStyle:s.outlineStyle, outlineWidth:s.outlineWidth, focusVisible:el.matches(':focus-visible'), x:Math.round(r.x), y:Math.round(r.y), width:Math.round(r.width), height:Math.round(r.height), companyRight:Math.round(companyRect.right), companyCenterY:Math.round(companyRect.top+companyRect.height/2), connectorCenterX:Math.round(r.left+r.width/2), connectorCenterY:Math.round(r.top+r.height/2), warningToken:root.getPropertyValue('--bs-warning').trim(), textDarkToken:root.getPropertyValue('--faro-navy').trim() };
      });
      await page.keyboard.press('Enter');
      await page.getByRole('heading', { name:'Capturando vínculo' }).waitFor();
      const activeButton = page.getByRole('button', { name:'Vinculando compañía y aplicación' });
      await activeButton.waitFor({ state:'visible' });
      const activeStyle = await activeButton.evaluate((el) => { const s=getComputedStyle(el); const r=el.getBoundingClientRect(); const company=el.closest('.entity-card'); const companyRect=company.getBoundingClientRect(); const root=getComputedStyle(document.documentElement); return { className:el.className, background:s.backgroundColor, color:s.color, fontFamily:s.fontFamily, fontSize:s.fontSize, x:Math.round(r.x), y:Math.round(r.y), width:Math.round(r.width), height:Math.round(r.height), companyRight:Math.round(companyRect.right), companyCenterY:Math.round(companyRect.top+companyRect.height/2), connectorCenterX:Math.round(r.left+r.width/2), connectorCenterY:Math.round(r.top+r.height/2), warningToken:root.getPropertyValue('--bs-warning').trim(), textDarkToken:root.getPropertyValue('--faro-navy').trim() }; });
      const alert = page.getByRole('alert').first();
      await alert.waitFor({ state:'visible' });
      const alertStyle = await alert.evaluate((el) => { const s=getComputedStyle(el); const surface=el.closest('.company-registration-visual-surface'); const tokens=surface ? getComputedStyle(surface) : null; return { className:el.className, background:s.backgroundColor, color:s.color, text:el.innerText, infoToken:tokens?.getPropertyValue('--info').trim() ?? null, infoBackgroundToken:tokens?.getPropertyValue('--info-transparent').trim() ?? null }; });
      await mkdir(resolve(here, 'screenshots'), { recursive:true });
      await page.screenshot({ path:resolve(here, 'screenshots', `T014-${viewport.name}.png`), fullPage:true });
      result.observations.push({ viewport, idleStyle, activeStyle, alertStyle, keyboardActivation:true });
      await page.getByRole('button', { name:'Cancelar', exact:true }).click();
      await page.getByRole('heading', { name:'Capturando vínculo' }).waitFor({ state:'detached' });
    }
    return { routePath:new URL(page.url()).pathname };
  });
  result.sessionAuthentication = session.authentication;
  result.sessionAuthorization = session.authorization;
  result.sessionCleanup = session.cleanup;
  const toRgb = (token) => { const value=String(token ?? '').replace('#','').trim(); if (!/^[0-9a-f]{6}$/i.test(value)) return null; const parts=value.match(/.{2}/g).map((part)=>parseInt(part,16)); return `rgb(${parts.join(', ')})`; };
  const visualMatches = result.observations.length === 2 && result.observations.every(({ idleStyle, activeStyle, alertStyle, keyboardActivation }) =>
    idleStyle.width === activeStyle.width && idleStyle.height === activeStyle.height &&
    Math.abs(idleStyle.connectorCenterX-idleStyle.companyRight) <= 1 && Math.abs(activeStyle.connectorCenterX-activeStyle.companyRight) <= 1 &&
    Math.abs(idleStyle.connectorCenterY-idleStyle.companyCenterY) <= 1 && Math.abs(activeStyle.connectorCenterY-activeStyle.companyCenterY) <= 1 &&
    idleStyle.focusVisible && idleStyle.outlineStyle === 'solid' && Number.parseFloat(idleStyle.outlineWidth) >= 2 &&
    activeStyle.background === toRgb(activeStyle.warningToken) && activeStyle.color === toRgb(activeStyle.textDarkToken) && activeStyle.className.includes('bg-warning') && activeStyle.className.includes('text-dark') &&
    alertStyle.className.includes('alert-info') && alertStyle.background === toRgb(alertStyle.infoBackgroundToken) && alertStyle.color === toRgb(alertStyle.infoToken) && keyboardActivation);
  result.state = visualMatches ? 'PASS_DEV' : 'FAIL_DEV';
  result.visualMatches = visualMatches;
} catch (error) {
  result.state = 'FAIL_DEV';
  result.failureCode = String(error?.message ?? 'VISUAL_CHECK_FAILED').replace(/[^A-Z0-9_:-]/gi, '_').slice(0,100);
}
result.completedAt = new Date().toISOString();
await writeFile(reportPath, `${JSON.stringify(result, null, 2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ state:result.state, caseId:result.caseId, visualMatches:result.visualMatches ?? false, viewports:result.observations.map((x) => x.viewport.name), reportPath }));
if (result.state !== 'PASS_DEV') process.exitCode=1;
