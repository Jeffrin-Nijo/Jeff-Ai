const form=document.getElementById("chatForm");
const input=document.getElementById("question");
const messages=document.getElementById("messages");
const welcome=document.getElementById("welcome");
const sendButton=document.getElementById("sendButton");
const API_URL=(window.JEFF_AI_CONFIG?.API_URL||"").replace(/\/+$/,"");

function addMessage(role,text,extraClass=""){
  welcome.style.display="none";
  const row=document.createElement("div");row.className=`message ${role}`;
  const avatar=document.createElement("div");avatar.className="avatar";avatar.textContent=role==="user"?"Y":"✦";
  const bubble=document.createElement("div");bubble.className=`bubble ${extraClass}`;bubble.textContent=text;
  row.append(avatar,bubble);messages.appendChild(row);
  document.getElementById("conversation").scrollTop=document.getElementById("conversation").scrollHeight;
  return bubble;
}
async function sendMessage(text){
  const question=text.trim();if(!question||sendButton.disabled)return;
  addMessage("user",question);input.value="";input.style.height="auto";
  sendButton.disabled=true;
  const waiting=addMessage("assistant","Jeff AI is thinking…","typing");
  try{
    if(!API_URL||API_URL.includes("PASTE_YOUR_WORKER_URL")){
      throw new Error("Connect your Worker first: add its URL in config.js, then redeploy this Pages site.");
    }
    const response=await fetch(`${API_URL}/chat`,{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message:question})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||`Server error (${response.status})`);
    waiting.textContent=data.reply||"I couldn't create an answer. Please try again.";
    waiting.classList.remove("typing");
  }catch(error){
    waiting.textContent=error.message||"Something went wrong. Please try again.";
    waiting.classList.remove("typing");waiting.classList.add("error");
  }finally{sendButton.disabled=false;input.focus();}
}
form.addEventListener("submit",e=>{e.preventDefault();sendMessage(input.value)});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,140)+"px"});
document.querySelectorAll("[data-prompt]").forEach(button=>button.addEventListener("click",()=>sendMessage(button.dataset.prompt)));
document.getElementById("newChat").addEventListener("click",()=>{messages.innerHTML="";welcome.style.display="block";input.focus()});
