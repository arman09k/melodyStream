import React, { useState } from 'react'
import bg from "/images/login.signup-bg.png?url"
import api from '../../../api'
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from '../../../authContext.jsx';


const Login = () => {
const navigate = useNavigate();
const { login } = useAuth();

  const [formData, setFormData] = useState({
    email : "",
    password : "",
  })

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("")

  const handleChange = (e) =>{
    setFormData({
      ...formData,
      [e.target.name] : e.target.value
    });
  }

  const handleSubmit = async(e) => {
        e.preventDefault();
        setLoading(true);

        try {
          const res = await api.post("/login",formData)
          setSuccess("User Login successfully, redirecting to Home page")

          const token = res.data.token;
          login(token, res.data.user);

        console.log("Login Success");
        setTimeout(() => {
          navigate("/");
        }, 1500);

        } catch (error) {
          console.error(error)
          setError(error.response?.data?.message || "Login Failed")
        }finally{
          setLoading(false)
        }
  }

  return (
    <div className='flex justify-center items-center w-full h-screen bg-gray-950 px-4'>
      <div className='flex flex-row bg-[#0A0F1F] text-white w-full max-w-212.5 h-137.5 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl'>
        
       
        <div className='hidden md:block md:w-1/2'>
          <img 
            src={bg} 
            alt="Login Illustration" 
            className='w-full h-full object-cover' 
          />
        </div>

      
        <div className='flex flex-col justify-center w-full md:w-1/2 p-8 md:p-12 bg-[#111827]'>
          <h1 className='text-3xl font-bold mb-8 text-center'>Welcome Back</h1>
          
          {error && <p className="text-red-500 text-center mb-3">{error}</p>}

          {success && (
            <p className="text-green-500 text-center mb-3">{success}</p>
          )}

          <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
            <input 
              type="email" 
              placeholder="Email Address"
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              name='email'
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input 
              type="password" 
              placeholder="Password"
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              name='password'
              value={formData.password}
               onChange={handleChange}
               required
            />
            <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-lg transform active:scale-95 transition"
            disabled = {loading}
           >
             {loading ? "Logging..." : "Login"}
            </button>

          </form>

        <Link to="/signup" className="mt-6 text-sm text-gray-400 text-center">
            New to melody Stream ?  <span className="text-blue-400 cursor-pointer hover:underline">create an account</span>
          </Link>
        </div>

      </div>
    </div>
  )
}

export default Login;
