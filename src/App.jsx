import {useEffect,useMemo,useState} from "react";
import {createBlog,deleteBlog,errorMessage,getBlogs,updateBlog} from "./api.js";

const blank={title:"",author:"",content:"",image:"",video:""};
const words=text=>text.trim()?text.trim().split(/\s+/).length:0;
const validUrl=value=>{try{const u=new URL(value);return ["http:","https:"].includes(u.protocol)?u.href:""}catch{return ""}};
function youtube(value){
  try{const u=new URL(value);if(u.hostname==="youtu.be")return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
  if(u.hostname.endsWith("youtube.com")){const id=u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).at(-1);if(id&&!["watch","shorts"].includes(id))return `https://www.youtube-nocookie.com/embed/${id}`}}catch{}
  return "";
}
function date(value){const d=new Date(value);return Number.isNaN(d.getTime())?"Recently":new Intl.DateTimeFormat("en",{month:"short",day:"numeric",year:"numeric"}).format(d)}

function Editor({post,onClose,onSave,saving}){
  const [form,setForm]=useState(post||blank),[message,setMessage]=useState("");
  const count=words(form.content);
  function change(e){const {name,value}=e.target;if(name==="content"&&words(value)>1000){setMessage("The content limit is 1,000 words.");return}setMessage("");setForm(f=>({...f,[name]:value}))}
  async function submit(e){e.preventDefault();if(!form.title.trim()||!form.content.trim()){setMessage("A title and story are required.");return}
    await onSave({...form,title:form.title.trim(),author:form.author.trim()||"Guest",content:form.content.trim(),image:form.image.trim(),video:form.video.trim()})}
  return <div className="backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="editor" role="dialog" aria-modal="true" aria-labelledby="edit-title">
    <header><div><small>{post?"EDIT STORY":"NEW STORY"}</small><h2 id="edit-title">{post?"Edit your post":"Write a post"}</h2></div><button className="close" onClick={onClose} aria-label="Close">×</button></header>
    <form onSubmit={submit}>
      <label>Title<input name="title" value={form.title} onChange={change} maxLength="120" placeholder="Give your story a title" autoFocus/></label>
      <div className="row"><label>Author<input name="author" value={form.author} onChange={change} maxLength="60" placeholder="Your name"/></label><label>Cover image URL <i>optional</i><input name="image" value={form.image} onChange={change} placeholder="https://..."/></label></div>
      <label>Video URL <i>optional · YouTube or direct video file</i><input name="video" value={form.video} onChange={change} placeholder="https://..."/></label>
      <label>Story<textarea name="content" value={form.content} onChange={change} rows="9" placeholder="What would you like to share?"/></label>
      <div className="form-foot"><span className={count>=1000?"limit":""}>{count.toLocaleString()} / 1,000 words</span><div><button type="button" className="button light" onClick={onClose}>Cancel</button><button className="button dark" disabled={saving}>{saving?"Saving...":post?"Save changes":"Publish post"}</button></div></div>
      {message&&<p className="form-error" role="alert">{message}</p>}
    </form>
  </section></div>
}

function Card({post,onEdit,onDelete}){
  const image=validUrl(post.image||""),video=validUrl(post.video||""),embed=post.video?youtube(post.video):"";
  return <article className="card">
    {image&&<img className="cover" src={image} alt="" loading="lazy" onError={e=>e.currentTarget.hidden=true}/>}
    <div className="card-content"><div className="meta"><b>{post.author||"Guest"}</b><span>·</span>{date(post.updatedAt||post.createdAt)}</div>
      <h2>{post.title}</h2><div className="copy">{(post.content||"").split(/\n+/).map((p,i)=>p&&<p key={i}>{p}</p>)}</div>
      {video&&(embed?<div className="embed"><iframe src={embed} title={`Video for ${post.title}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div>:<video className="video" src={video} controls preload="metadata">Video playback is unsupported.</video>)}
      <footer className="card-foot"><span>{words(post.content||"")} words</span><div><button onClick={()=>onEdit(post)}>Edit</button><button className="delete" onClick={()=>onDelete(post)}>Delete</button></div></footer>
    </div>
  </article>
}

export default function App(){
  const [blogs,setBlogs]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[query,setQuery]=useState(""),[editor,setEditor]=useState(null),[saving,setSaving]=useState(false);
  async function load(){setLoading(true);setError("");try{const data=await getBlogs();setBlogs(Array.isArray(data)?data:[])}catch(e){setError(errorMessage(e))}finally{setLoading(false)}}
  useEffect(()=>{load()},[]);
  const visible=useMemo(()=>{const q=query.trim().toLocaleLowerCase();return [...blogs].filter(p=>!q||`${p.title} ${p.author} ${p.content}`.toLocaleLowerCase().includes(q)).sort((a,b)=>new Date(b.updatedAt||b.createdAt)-new Date(a.updatedAt||a.createdAt))},[blogs,query]);
  async function save(values){setSaving(true);setError("");try{const now=new Date().toISOString();if(editor.id){const saved=await updateBlog(editor.id,{...values,createdAt:editor.createdAt,updatedAt:now});setBlogs(all=>all.map(p=>p.id===editor.id?saved:p))}else{const saved=await createBlog({...values,createdAt:now,updatedAt:now});setBlogs(all=>[saved,...all])}setEditor(null)}catch(e){setError(errorMessage(e))}finally{setSaving(false)}}
  async function remove(post){if(!window.confirm(`Delete "${post.title}"? This cannot be undone.`))return;setError("");try{await deleteBlog(post.id);setBlogs(all=>all.filter(p=>p.id!==post.id))}catch(e){setError(errorMessage(e))}}
  const newPost=()=>setEditor({...blank});
  return <main className="page">
    <nav className="topbar"><a className="brand" href="#"> <span>f.</span> fieldnotes</a><p>A little space for your thoughts</p><button className="button dark" onClick={newPost}>＋ Write a post</button></nav>
    <section className="intro"><small>THE FIELDNOTES JOURNAL</small><h1>Ideas worth<br/><em>holding onto.</em></h1><p>A home for stories, observations, and things learned along the way.</p></section>
    <section className="feed"><div className="toolbar"><div><small>THE JOURNAL</small><span>{blogs.length} {blogs.length===1?"story":"stories"}</span></div><label className="search"><span>⌕</span><input aria-label="Search blogs" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search stories..."/></label></div>
      {error&&<div className="error" role="alert"><span>{error}</span><button onClick={load}>Try again</button></div>}
      {loading?<div className="state" role="status"><i className="spinner"/>Loading stories...</div>:visible.length===0?<div className="state empty"><div className="mark">{query?"⌕":"✳"}</div><h2>{query?"No stories found":"The page is yours."}</h2><p>{query?"Try a different keyword, or clear your search.":"There are no posts yet. Start the journal with a story of your own."}</p>{query?<button onClick={()=>setQuery("")}>Clear search</button>:<button className="button dark" onClick={newPost}>Write the first post</button>}</div>:<div className="posts">{visible.map(post=><Card key={post.id} post={post} onEdit={p=>setEditor({...p})} onDelete={remove}/>)}</div>}
    </section>
    <footer className="site-foot"><b>fieldnotes</b><span>Made for stories that stay with you.</span></footer>
    {editor&&<Editor key={editor.id||"new"} post={editor.id?editor:null} onClose={()=>setEditor(null)} onSave={save} saving={saving}/>}
  </main>
}