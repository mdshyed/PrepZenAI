import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../context/userContext';
import { validateEmail } from '../../utils/helper';
import { BASE_URL } from '../../utils/apiPaths';
import toast from 'react-hot-toast';

function Signup({ setCurrentPage }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { updateUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Please enter your full name');
      return false;
    }

    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }

    return true;
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      console.log('Starting signup process...');

      const response = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password
        })
      });

      const data = await response.json();
      console.log('Signup response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      if (data.token && data._id) {
        console.log('Registration successful, updating user context...');

        // Store token in localStorage
        localStorage.setItem('token', data.token);

        // Update user context
        updateUser(data);

        // Show success message
        toast.success(`Welcome, ${data.name}! Account created successfully.`);

        // Navigate to dashboard
        console.log('Navigating to dashboard...');
        navigate('/dashboard');
      } else {
        throw new Error('Invalid response from server');
      }

    } catch (error) {
      console.error('Signup error:', error);
      setError(error.message || 'Something went wrong. Please try again.');
      toast.error('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[90vw] md:w-[33vw] p-7 flex flex-col justify-center">
      <h3 className="text-lg font-semibold text-black">Create an account</h3>
      <p className="text-xs text-slate-700 mt-[5px] mb-6">
        Join us today by filling out the form below
      </p>

      <form onSubmit={handleSignup} className="space-y-4">
        {/* Full Name Input */}
        <div>
          <label className="text-[13px] text-slate-800 block mb-1">
            Full Name
          </label>
          <div className="input-box">
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              className="w-full bg-transparent outline-none"
              value={formData.name}
              onChange={handleInputChange}
              disabled={loading}
              required
            />
          </div>
        </div>

        {/* Email Input */}
        <div>
          <label className="text-[13px] text-slate-800 block mb-1">
            Email Address
          </label>
          <div className="input-box">
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              className="w-full bg-transparent outline-none"
              value={formData.email}
              onChange={handleInputChange}
              disabled={loading}
              required
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label className="text-[13px] text-slate-800 block mb-1">
            Password
          </label>
          <div className="input-box">
            <input
              type="password"
              name="password"
              placeholder="Minimum 6 characters"
              className="w-full bg-transparent outline-none"
              value={formData.password}
              onChange={handleInputChange}
              disabled={loading}
              required
              minLength={6}
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-red-500 text-xs py-2 px-3 bg-red-50 rounded-md">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full text-sm font-semibold py-3 px-7 rounded-lg transition-all duration-200 ${
            loading
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-black text-white hover:bg-amber-600 hover:shadow-lg transform hover:scale-[1.02]'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating Account...
            </span>
          ) : (
            'Sign Up'
          )}
        </button>

        {/* Login Link */}
        <p className="text-[13px] text-slate-600 text-center mt-4">
          Already have an account?{' '}
          <button
            type="button"
            className="font-medium text-amber-600 underline hover:text-amber-700 transition-colors"
            onClick={() => setCurrentPage('login')}
            disabled={loading}
          >
            Login
          </button>
        </p>
      </form>
    </div>
  );
}

export default Signup;
