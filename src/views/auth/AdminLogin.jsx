/* eslint-disable jsx-a11y/img-redundant-alt */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { admin_login, messageClear } from '../../store/Reducers/authReducer';
import { PropagateLoader } from 'react-spinners';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loader, errorMessage, successMessage } = useSelector((state) => state.auth);

  const [state, setState] = useState({
    email: "",
    password: ""
  });
  
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState({
    email: false,
    password: false
  });

  const overrideStyle = {
    display: 'flex',
    margin: '0 auto',
    height: '24px',
    justifyContent: 'center',
    alignItems: 'center' 
  };

  const inputHandle = (e) => {
    setState({
      ...state,
      [e.target.name]: e.target.value
    });
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const handleFocus = (field) => {
    setIsFocused({...isFocused, [field]: true});
  };

  const handleBlur = (field) => {
    setIsFocused({...isFocused, [field]: false});
  };

  const submit = (e) => {
    e.preventDefault();
    dispatch(admin_login(state));
  };

  useEffect(() => {
    if (errorMessage) {
      toast.error(errorMessage, {
        style: {
          background: '#ff4757',
          color: '#fff',
        }
      });
      dispatch(messageClear());
    }
    if (successMessage) {
      toast.success(successMessage, {
        style: {
          background: '#2ed573',
          color: '#fff',
        }
      });
      dispatch(messageClear());
      navigate('/');
    }
  }, [errorMessage, successMessage, dispatch, navigate]); 

  const { email, password } = state;

  return (
    <div className='min-w-screen min-h-screen bg-gradient-to-br from-[#6a11cb] to-[#2575fc] flex justify-center items-center p-4'>
      {/* Floating Particles Background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-white/10 animate-float"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 30 + 10}px`,
              height: `${Math.random() * 30 + 10}px`,
              animationDuration: `${Math.random() * 10 + 15}s`,
              animationDelay: `${Math.random() * 5}s`
            }}
          />
        ))}
      </div>
      
      <div className='relative w-full max-w-md'>
        {/* Glassmorphism Card */}
        <div className='bg-white/10 backdrop-blur-lg rounded-xl shadow-2xl border border-white/20 overflow-hidden transform transition-all duration-500 hover:shadow-2xl'>
          {/* Decorative Elements */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/30 rounded-full blur-xl"></div>
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-blue-500/30 rounded-full blur-xl"></div>
          
          {/* Header with Logo */}
          <div className='p-8 pb-0'>
            <div className='flex flex-col items-center mb-8'>
              <div className='w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg mb-4'>
                <div className='w-16 h-16 bg-gradient-to-br from-[#6a11cb] to-[#2575fc] rounded-full flex items-center justify-center'>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <h1 className='text-2xl font-bold text-white'>Admin Portal</h1>
              <p className='text-white/80 mt-2'>Sign in to your account</p>
            </div>
          </div>

          <form onSubmit={submit} className='p-8 pt-4'>
            {/* Email Field */}
            <div className='mb-6 relative'>
              <div className={`flex items-center border-b ${isFocused.email ? 'border-white' : 'border-white/40'} transition-colors duration-300 pb-2`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <input 
                  onChange={inputHandle} 
                  value={email} 
                  className='bg-transparent w-full py-2 text-white placeholder-white/60 focus:outline-none focus:ring-0' 
                  type="email" 
                  name='email' 
                  placeholder='Email address' 
                  id='email' 
                  required
                  onFocus={() => handleFocus('email')}
                  onBlur={() => handleBlur('email')}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className='mb-8 relative'>
              <div className={`flex items-center border-b ${isFocused.password ? 'border-white' : 'border-white/40'} transition-colors duration-300 pb-2`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <input 
                  onChange={inputHandle} 
                  value={password} 
                  className='bg-transparent w-full py-2 text-white placeholder-white/60 focus:outline-none focus:ring-0' 
                  type={isPasswordVisible ? "text" : "password"} 
                  name='password' 
                  placeholder='Password' 
                  id='password' 
                  required
                  onFocus={() => handleFocus('password')}
                  onBlur={() => handleBlur('password')}
                />
                <button 
                  type="button" 
                  onClick={togglePasswordVisibility}
                  className="text-white/60 hover:text-white ml-2"
                >
                  {isPasswordVisible ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  )}
                </button>
              </div>
              <div className='flex justify-end mt-2'>
                <a href="#" className='text-sm text-white/70 hover:text-white transition-colors duration-200'>Forgot password?</a>
              </div>
            </div>

            {/* Login Button */}
            <button 
              disabled={loader} 
              className='w-full bg-gradient-to-r from-[#ff416c] to-[#ff4b2b] hover:from-[#ff4b2b] hover:to-[#ff416c] text-white font-medium py-3 rounded-lg shadow-lg transform transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center'
            >
              {loader ? (
                <PropagateLoader color='#fff' cssOverride={overrideStyle} />
              ) : (
                <>
                  <span>Sign In</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                </>
              )}
            </button>

            <div className='mt-6 text-center'>
              <p className='text-white/70 text-sm'>
                By signing in, you agree to our <a href="#" className='text-white hover:underline'>Terms of Service</a> and <a href="#" className='text-white hover:underline'>Privacy Policy</a>
              </p>
            </div>
          </form>
          
          {/* Footer */}
          <div className='bg-white/10 p-4 text-center text-white/60 text-sm'>
            © 2023 Admin Portal. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;