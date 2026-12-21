/**
 * KATHA STUDIO AI — secure Runway proxy (Cloudflare Worker)
 * Set RUNWAY_API_KEY as a Worker secret. Never put it in the website.
 * Deploy this Worker separately, then set KATHA_API_URL in the website UI.
 */
const API="https://api.dev.runwayml.com";
const VERSION="2024-11-06";
export default {
  async fetch(request, env) {
    const cors={
      "Access-Control-Allow-Origin":"*",
      "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
      "Access-Control-Allow-Headers":"Content-Type",
      "Content-Type":"application/json"
    };
    if(request.method==="OPTIONS") return new Response(null,{headers:cors});
    if(!env.RUNWAY_API_KEY) return reply({error:"Server is not configured yet. Add RUNWAY_API_KEY as a Worker secret."},500,cors);
    const url=new URL(request.url);
    const headers={"Authorization":"Bearer "+env.RUNWAY_API_KEY,"X-Runway-Version":VERSION,"Content-Type":"application/json"};
    try {
      if(url.pathname==="/generate" && request.method==="POST") {
        const body=await request.json();
        if(typeof body.promptImage!=="string" || !body.promptImage.startsWith("data:image/"))
          return reply({error:"Upload one image to begin."},400,cors);
        if(body.promptImage.length>6_500_000) return reply({error:"Image is too large. Choose a smaller image (under about 4 MB)."},413,cors);
        const payload={
          model:"seedance2_5_flash",
          promptImage:body.promptImage,
          promptText:String(body.promptText||"Animate this image naturally with cinematic camera movement.").slice(0,1800),
          ratio:"720:1280",
          duration:5
        };
        const upstream=await fetch(API+"/v1/image_to_video",{method:"POST",headers,body:JSON.stringify(payload)});
        const data=await upstream.json();
        return reply(data,upstream.status,cors);
      }
      if(url.pathname.startsWith("/task/") && request.method==="GET") {
        const id=decodeURIComponent(url.pathname.slice(6));
        if(!/^[A-Za-z0-9_-]{6,100}$/.test(id)) return reply({error:"Invalid task ID."},400,cors);
        const upstream=await fetch(API+"/v1/tasks/"+id,{headers});
        const data=await upstream.json();
        return reply(data,upstream.status,cors);
      }
      return reply({error:"KATHA API is running. Use POST /generate or GET /task/{id}."},404,cors);
    } catch(e) { return reply({error:"Request failed. Please try again."},500,cors); }
  }
};
function reply(data,status,headers){return new Response(JSON.stringify(data),{status,headers});}
