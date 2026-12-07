import axios from "axios";
const api = axios.create({baseURL:"/api",timeout:10000,headers:{"Content-Type":"application/json"}});
export const getBlogs=()=>api.get("/blogs").then(r=>r.data);
export const createBlog=blog=>api.post("/blogs",blog).then(r=>r.data);
export const updateBlog=(id,blog)=>api.put(`/blogs/${id}`,blog).then(r=>r.data);
export const deleteBlog=id=>api.delete(`/blogs/${id}`);
export function errorMessage(error){
  if(error.code==="ECONNABORTED") return "The request took too long. Please try again.";
  if(error.response) return error.response.data?.message||"The API request failed. Please try again.";
  return "Could not reach the blog API. Start JSON Server with npm run api.";
}