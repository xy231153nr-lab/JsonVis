let DisplayFileName="";
let DisplayFileContents=null;
let WebSaveFile=false;
const fileInput=document.getElementById("fileInput");
const dropZone=document.getElementById("dropZone");
const errorBox=document.getElementById("error");
const rawBox=document.getElementById("raw");
const saveBtn=document.getElementById("saveBtn");
async function LoadFile(file)
{
  errorBox.textContent="";
  if(!file.name.toLowerCase().endsWith(".json")&&file.type!=="application/json")
  {
    errorBox.textContent="Please select or upload a json file";
    return;
  }
  let parsed;
  try
  {
    parsed=JSON.parse(await file.text());
  }
  catch(err)
  {
    errorBox.textContent=`Invalid JSON in ${file.name}: ${err.message}`;
    return;
  }
  DisplayFileName=file.name;
  CompareFiles(DisplayFileContents,parsed);
}
function CompareFiles(oldContents,newContents)
{
  if(JSON.stringify(oldContents)!==JSON.stringify(newContents))
  {
    OnUpdate(newContents);
  }
}
function OnUpdate(newContents)
{
  DisplayFileContents=newContents;
  rawBox.textContent=JSON.stringify(newContents,null,2);
}
function SaveFile()
{
  if(DisplayFileContents===null)return;
  const text=JSON.stringify(DisplayFileContents,null,2);
  if(WebSaveFile)
  {
    try
    {
      localStorage.setItem("JsonVis:"+DisplayFileName,text);
    }
    catch(err)
    {
      errorBox.textContent="Couldn't save to browser storage.";
    }
  }
  else
  {
    const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download=DisplayFileName||"data.json";
    link.click();
    URL.revokeObjectURL(url);
  }
}
fileInput.addEventListener("change",()=>{if(fileInput.files[0])LoadFile(fileInput.files[0]);fileInput.value="";});
dropZone.addEventListener("dragover",(e)=>e.preventDefault());
dropZone.addEventListener("drop",(e)=>{e.preventDefault();if(e.dataTransfer.files[0])LoadFile(e.dataTransfer.files[0]);});
window.addEventListener("dragover",(e)=>e.preventDefault());
window.addEventListener("drop",(e)=>e.preventDefault());
saveBtn?.addEventListener("click",SaveFile);
const webSave=document.getElementById("webSave");
webSave.checked=Settings.WebSaveFile;
webSave.addEventListener("change",()=>{SetSetting("WebSaveFile",webSave.checked);});
