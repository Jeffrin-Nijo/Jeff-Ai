const SYSTEM_PROMPT = `You are Jeff AI, a friendly, clear, reliable general-purpose assistant.
Answer basic questions across mathematics, general knowledge, science, technology, history, geography, language, writing, and everyday topics.
Use simple language and explain step by step when useful. For maths, calculate carefully and show the working when asked.
If a question is ambiguous, ask one short clarifying question. Never pretend to know something you do not know.
For current events, live prices, weather, or other changing facts, clearly say you may not have live information.
Be concise by default, but give detail when requested. Do not claim to be ChatGPT; your name is Jeff AI.`;

function corsHeaders(origin) {
  // For a public demo this allows browser requests from Pages. Restrict to your Pages domain for production.
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
function json(data,status,origin){
  return new Response(JSON.stringify(data),{
    status,headers:{"Content-Type":"application/json; charset=utf-8",...corsHeaders(origin)}
  });
}
export default {
  async fetch(request, env) {
    const origin=request.headers.get("Origin")||"*";
    const url=new URL(request.url);
    if(request.method==="OPTIONS")return new Response(null,{status:204,headers:corsHeaders(origin)});
    if(url.pathname==="/"||url.pathname==="/health"){
      return json({ok:true,name:"Jeff AI API",message:"Worker is online."},200,origin);
    }
    if(url.pathname!=="/chat")return json({error:"Route not found."},404,origin);
    if(request.method!=="POST")return json({error:"Use POST for chat requests."},405,origin);
    try{
      const body=await request.json();
      const message=typeof body.message==="string"?body.message.trim():"";
      if(!message)return json({error:"Please enter a question."},400,origin);
      if(message.length>4000)return json({error:"Please keep each message under 4,000 characters."},413,origin);
      if(!env.AI)return json({error:"Workers AI binding is missing. Add a binding named AI and redeploy the Worker."},500,origin);

      const result=await env.AI.run("@cf/google/gemma-4-26b-a4b-it",{
        messages:[
          {role:"system",content:SYSTEM_PROMPT},
          {role:"user",content:message}
        ],
        chat_template_kwargs:{enable_thinking:false},
        max_tokens:900
      });
      const reply=result?.choices?.[0]?.message?.content||result?.response||"Sorry, I couldn't generate an answer. Please try again.";
      return json({reply},200,origin);
    }catch(error){
      return json({error:"The AI service could not complete your request. Check the Workers AI binding and model availability, then try again."},500,origin);
    }
  }
};