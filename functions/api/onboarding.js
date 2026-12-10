const scriptUrl = 'https://script.google.com/macros/s/AKfycbw0NV0W6dpehPeuupnpS8_XTy8pXg1iVeZX3Ww50Q6-lpzxlpIz6BNF7TwsA-dJWs5BXg/exec';
const output = (body, status = 200) => new Response(JSON.stringify(body), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
export async function onRequestPost({request}) {
  if (request.headers.get('Origin') !== new URL(request.url).origin || !/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return output({ok:false,error:'Please use the signup form.'},403);
  try {
    const raw = await request.text();
    if (raw.length>10000) return output({ok:false,error:'Please shorten your answers.'},413);
    const data=JSON.parse(raw);
    if (!['start','offer','sign','direct-sign','status'].includes(data?.action)) return output({ok:false,error:'Invalid request.'},400);
    const upstream=await fetch(scriptUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:raw,redirect:'follow',signal:AbortSignal.timeout(20000)});
    if (!upstream.ok || !(upstream.headers.get('content-type')||'').includes('application/json')) return output({ok:false,error:'The signup service is temporarily unavailable. Email apartmentblogco@gmail.com for help.'},502);
    const result=await upstream.json();
    if (!result || typeof result.ok!=='boolean') throw Error('Invalid response');
    return output(result,result.ok?200:400);
  } catch { return output({ok:false,error:'The signup service is temporarily unavailable. Email apartmentblogco@gmail.com for help.'},502); }
}
