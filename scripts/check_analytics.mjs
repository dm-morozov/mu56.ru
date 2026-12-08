import assert from 'node:assert/strict';
import {analyticsPageUrl, safeParams, safePath, contactChannel, track, trackContactClick, submissionErrorReason, ANALYTICS_CHOICE} from '../frontend/src/lib/analytics.ts';
import {FormJourney} from '../frontend/src/lib/form-journey.ts';
assert.deepEqual(safeParams({name:'Private Name',phone:'+70000000000',comment:'secret',date:'2026-11-01',query:'personal',program:'animation',hero:'harry-potter',status:429,seconds:Infinity}),{program:'animation',hero:'harry-potter',status:429});
assert.equal(safePath('/characters/harry-potter?phone=private#name'),'/characters/harry-potter');
assert.equal(safePath('/admin/leads/123'),null); assert.equal(safePath('/privacy'),null);
assert.equal(safePath('/venues/'), '/venues');
assert.equal(safePath('/venues/vinni-puh?phone=private#comment'), '/venues/vinni-puh');
for (const path of ['/venues/vinni-puh/admin', '/admin/venues', '/venues/+79000000000', '/venues/%D0%B8%D0%BC%D1%8F']) assert.equal(safePath(path), null);
for (const source of ['yandex_maps', 'google_maps', '2gis']) {
  assert.equal(analyticsPageUrl('/', `?utm_source=${source}&phone=private&utm_campaign=private`), `https://mu56.ru/?utm_source=${source}`);
}
assert.equal(analyticsPageUrl('/venues/vinni-puh/', '?utm_source=winnipuhtort&utm_medium=referral&utm_campaign=venue_partner&name=private'), 'https://mu56.ru/venues/vinni-puh?utm_source=winnipuhtort');
assert.equal(analyticsPageUrl('/transformers/bumblebee', '?utm_source=chatgpt.com&ref=private'), 'https://mu56.ru/transformers/bumblebee?utm_source=chatgpt.com');
for (const search of ['?utm_source=private', '?utm_source=yandex_maps&utm_source=private', '?utm_source=winnipuhtort', '?utm_source=yandex_maps%26phone%3Dprivate']) {
  assert.equal(analyticsPageUrl('/', search), 'https://mu56.ru/');
}
assert.equal(analyticsPageUrl('/transformers', '?utm_source=google_maps'), 'https://mu56.ru/transformers');
assert.equal(analyticsPageUrl('/admin/leads', '?utm_source=google_maps'), null);
assert.equal(analyticsPageUrl('/admin/leads', '?utm_source=chatgpt.com'), null);
assert.deepEqual(safeParams({utm_source:'google_maps', name:'private'}), {});
assert.equal(submissionErrorReason(403), 'csrf');
assert.equal(submissionErrorReason(409), 'conflict');
assert.equal(submissionErrorReason(400), 'validation');
assert.equal(submissionErrorReason(429), 'rate_limit');
assert.equal(submissionErrorReason(502), 'server');
assert.equal(submissionErrorReason(404), 'unknown');
let consent='denied', calls=[];
globalThis.localStorage={getItem: key=>key===ANALYTICS_CHOICE?consent:null};
globalThis.window={location:{hostname:'mu56.ru',pathname:'/packages'},mu56AnalyticsReady:true,ym:(...args)=>calls.push(args)};
assert.equal(track('form_open'),false); consent='accepted'; assert.equal(track('form_open',{phone:'private',program:'animation'}),true);
assert.equal(calls.length,1); assert.equal(JSON.stringify(calls).includes('private'),false);
assert.equal(contactChannel('https://yandex.ru/maps/org/mir_ulybok/170646325221/?private=secret'), 'maps');
assert.equal(contactChannel('https://yandex.ru/search?text=private'), '');
assert.equal(contactChannel('https://yandex.ru.example.com/maps/org/123/'), '');
assert.equal(contactChannel('tel:+70000000000'), 'phone');
assert.equal(contactChannel('https://t.me/dem2014'), 'telegram');
assert.equal(track('contact_click', {channel:contactChannel('https://yandex.ru/maps/org/170646325221/'),href:'private'}), true);
assert.deepEqual(calls.at(-1).at(-1), {channel:'maps',page:'/packages',schema:'v1'});
window.location.hostname='localhost'; assert.equal(track('form_open'),false); window.location.hostname='dev.mu56.ru'; assert.equal(track('form_open'),false);
window.location.hostname='mu56.ru'; window.mu56AnalyticsReady=false; assert.equal(track('form_open'),false);
window.mu56AnalyticsReady=true; window.location.pathname='/venues/vinni-puh?phone=private#comment';
assert.equal(track('form_open', {program:'animation',phone:'private'}),true);
assert.deepEqual(calls.at(-1).at(-1), {program:'animation',page:'/venues/vinni-puh',schema:'v1'});
assert.equal(track('quote_error', {reason:'timeout',status:0,message:'private',url:'private',stack:'private'}),true);
assert.deepEqual(calls.at(-1).at(-1), {reason:'timeout',status:0,page:'/venues/vinni-puh',schema:'v1'});
assert.equal(track('submit_error', {reason:'conflict',status:409,comment:'private'}),true);
assert.equal(calls.at(-1).at(-1).reason, 'conflict');
consent='denied'; assert.equal(track('quote_error', {reason:'network'}),false); consent='accepted';
let events=[], clock=1000;
const journey=new FormJourney((event,params)=>events.push({event,params}),()=>clock);
journey.open({program:'animation'}); journey.change('phone',true); journey.change('phone',true); clock=16000;
journey.invalid('data_consent'); journey.submit(); journey.error('network'); journey.submit(); journey.success(); journey.success(); journey.close('close');
assert.equal(events.filter(x=>x.event==='form_start').length,1); assert.equal(events.filter(x=>x.event==='contact_ready').length,1);
assert.equal(events.filter(x=>x.event==='form_progress' && x.params.field==='phone').length,1);
assert.equal(events.filter(x=>x.event==='lead_success').length,1); assert.equal(events.filter(x=>x.event==='form_abandon').length,0);
assert.equal(events.find(x=>x.event==='lead_success').params.attempt,2); assert.equal(events.find(x=>x.event==='lead_success').params.seconds,15);
journey.open({program:'unknown'}); journey.focus('phone'); journey.close('close'); journey.close('pagehide');
assert.equal(events.filter(x=>x.event==='form_abandon').length,1); assert.equal(events.at(-1).params.field,'phone'); assert.equal(events.at(-1).params.started,false);
journey.open({}); journey.change('offering'); journey.close('pagehide'); journey.resume(); journey.success(); journey.close('close');
assert.equal(events.filter(x=>x.event==='form_abandon').length,2); assert.equal(events.filter(x=>x.event==='lead_success').length,2);
let quoteEvents=[];
const quoteJourney = new FormJourney((event,params)=>quoteEvents.push({event,params}));
quoteJourney.quoteError('network'); assert.equal(quoteEvents.length,0);
quoteJourney.open({program:'animation'}); quoteJourney.quoteError('timeout'); quoteJourney.quoteError('server',502);
assert.equal(quoteEvents.filter(x=>x.event==='quote_error').length,2);
assert.equal(quoteEvents.filter(x=>x.event==='form_submit' || x.event==='submit_error' || x.event==='form_start').length,0);
assert.equal(quoteEvents.at(-1).params.attempt,0);
quoteJourney.close('close'); const closedCount=quoteEvents.length;
quoteJourney.quoteError('network'); assert.equal(quoteEvents.length,closedCount);
quoteJourney.open({}); quoteJourney.success(); const savedCount=quoteEvents.length;
quoteJourney.quoteError('network'); assert.equal(quoteEvents.length,savedCount);
// A same-entry draft retains rendered state while the original CTA still
// names ice-breath. Reopening must emit the restored composition immediately,
// before any field change or a new quote response can trigger another update.
let draftEvents=[];
const draftJourney=new FormJourney((event,params)=>draftEvents.push({event,params}),()=>clock);
const originalCta={program:'ice-breath',hero:'unknown',details:true};
const restoredComposition={program:'sweet-vibe',hero:'harry-potter',kind:'package',addon_count:1,price_band:'5000_9999',details:false};
draftJourney.open(originalCta);
draftJourney.update(restoredComposition);
draftJourney.close('close');
draftJourney.open(originalCta,restoredComposition);
assert.deepEqual(draftEvents.at(-1),{event:'form_open',params:restoredComposition});
draftJourney.submit(); draftJourney.success();
const restoredSuccess=draftEvents.at(-1);
for(const [key,value] of Object.entries(restoredComposition)) assert.equal(restoredSuccess.params[key],value,key);
assert.equal(restoredSuccess.params.attempt,1);
assert.equal(restoredSuccess.params.started,false); // No invented edit/contact event on reopen.
assert.equal(draftEvents.filter(x=>x.event==='form_start'||x.event==='contact_ready').length,0);
draftJourney.close('close');
// An animation draft may reopen before its quote has been fetched again.
// Preserve its real program and addons, never reuse an old known price band.
const waitingQuote={program:'animation',hero:'harry-potter',kind:'animation',addon_count:2,price_band:'unknown',details:true};
draftJourney.open(originalCta,waitingQuote);
draftJourney.quoteError('timeout');
for(const [key,value] of Object.entries(waitingQuote)) assert.equal(draftEvents.at(-1).params[key],value,key);
assert.equal(draftEvents.at(-1).params.attempt,0);
draftJourney.update({price_band:'10000_14999'});
draftJourney.invalid('data_consent');
assert.equal(draftEvents.at(-1).params.price_band,'10000_14999');
assert.equal(draftEvents.at(-1).params.program,'animation');
draftJourney.close('close');
draftJourney.open({program:'bumblebee',hero:'unknown',details:true});
assert.deepEqual(draftEvents.at(-1).params,{program:'bumblebee',hero:'unknown',details:true});
draftJourney.update({program:'bumblebee',hero:'unknown',kind:'transformer',addon_count:0,price_band:'unknown',details:true});
draftJourney.update({price_band:'5000_9999'}); // Recalculation after open enriches subsequent events.
draftJourney.error('network');
assert.equal(draftEvents.at(-1).params.program,'bumblebee');
assert.equal(draftEvents.at(-1).params.addon_count,0);
assert.equal(draftEvents.at(-1).params.price_band,'5000_9999');
assert.equal('phone' in draftEvents.at(-1).params,false);
assert.deepEqual(safeParams({ catalog_date_inquiry: 'private value' }), {});
assert.deepEqual(safeParams({ catalog_date_inquiry: 'optimus-prime' }), { catalog_date_inquiry: 'optimus-prime' });
window.location.pathname = '/transformers';
const catalogJourney = new FormJourney(track);
catalogJourney.open({ program: 'bumblebee', catalog_date_inquiry: 'bumblebee' });
assert.equal(calls.at(-1).at(-1).catalog_date_inquiry, 'bumblebee');
catalogJourney.update({ program: 'optimus-prime' });
catalogJourney.close('pagehide');
catalogJourney.resume();
assert.equal(calls.at(-1).at(-1).resumed, true);
catalogJourney.submit(); catalogJourney.success();
const catalogSuccess = calls.at(-1).at(-1);
assert.equal(calls.at(-1)[2], 'lead_success');
assert.equal(catalogSuccess.program, 'optimus-prime');
assert.equal(catalogSuccess.catalog_date_inquiry, 'bumblebee');
assert.equal(catalogSuccess.page, '/transformers');
catalogJourney.close('close');
catalogJourney.open({ program: 'bumblebee' }, { program: 'optimus-prime' });
assert.equal('catalog_date_inquiry' in calls.at(-1).at(-1), false);
consent = 'denied';
const consentCallCount = calls.length;
catalogJourney.open({ program: 'optimus-prime', catalog_date_inquiry: 'optimus-prime' });
catalogJourney.submit(); catalogJourney.success();
assert.equal(calls.length, consentCallCount);
consent = 'accepted';
const bookingContact = { bookingContactProgram: 'bumblebee', catalogDateInquiry: 'bumblebee' };
const contactLink = (href, dataset) => ({ href, closest: () => dataset ? { dataset } : null });
const telegramLink = contactLink('https://t.me/example?private=hidden', bookingContact);
bookingContact.bookingContactProgram = 'optimus-prime';
window.location.pathname = '/transformers';
assert.equal(trackContactClick(telegramLink), true);
assert.deepEqual(calls.at(-1), [105020810, 'reachGoal', 'contact_click', {
  channel: 'telegram', contact_surface: 'booking_form', program: 'optimus-prime',
  catalog_date_inquiry: 'bumblebee', page: '/transformers', schema: 'v1',
}]);
assert.equal(trackContactClick(contactLink('tel:+70000000000')), true);
assert.deepEqual(calls.at(-1).at(-1), {channel:'phone', page:'/transformers', schema:'v1'});
assert.deepEqual(safeParams({contact_surface:'private text', catalog_date_inquiry:'private text'}), {});
const contactCount = calls.length;
consent = 'denied';
assert.equal(trackContactClick(telegramLink), false);
assert.equal(calls.length, contactCount);
consent = 'accepted';

console.log('Analytics: privacy, consent/domain gating, quote errors, retries, success deduplication, abandon/resume and restored draft context passed.');
