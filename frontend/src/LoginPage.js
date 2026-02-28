import React, { useState, useEffect } from 'react';
import './LoginPage.css';

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [teacherCode, setTeacherCode] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({});

  const handleFormSubmit = async (e, isLoginMode) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate inputs
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (!isLoginMode && role === 'teacher' && !teacherCode.trim()) {
      setError('Teacher code is required');
      setLoading(false);
      return;
    }

    try {
      const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
      
      let payload;
      if (isLoginMode) {
        payload = { username, password };
      } else {
        payload = { username, email, password, role };
        if (role === 'teacher') {
          payload.teacherCode = teacherCode;
        }
      }

      const response = await fetch(`http://localhost:3001${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      // Store token and user info
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('username', data.username);
      localStorage.setItem('role', data.role);

      onLogin({
        userId: data.userId,
        username: data.username,
        role: data.role,
        token: data.token,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setTouched({});
    // Reset form
    setUsername('');
    setEmail('');
    setPassword('');
    setTeacherCode('');
    setRole('student');
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
  };

  return (
    <div className="login-container">
      <div className="auth-wrapper">
        {/* Login Section */}
        <div className={`auth-section login-section ${isLogin ? 'active' : ''}`}>
          <div className="form-container">
            <h2>Sign In</h2>
            {error && <div className="error">{error}</div>}
            <form className="login-form" onSubmit={(e) => handleFormSubmit(e, true)}>
              <div className="form-group">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={() => handleBlur('username')}
                  placeholder="Username or Email"
                  required
                />
              </div>

              <div className="form-group">
                <div className="password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => handleBlur('password')}
                    placeholder="Password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️ Hide' : '🔒 Show'}
                  </button>
                </div>
              </div>

              <a href="#forgot" className="forgot-password">Forgot Your Password?</a>

              <button
                type="submit"
                disabled={loading}
                className="submit-btn login-btn"
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    <span>Loading...</span>
                  </>
                ) : (
                  '🔐 SIGN IN'
                )}
              </button>
            </form>
          </div>

          {/* Purple Section */}
          <div className="auth-promo">
            <div className="promo-content">
              <h3>Hello, Friend!</h3>
              <p>Register with your personal details to use all of site features</p>
              <button
                type="button"
                onClick={() => handleToggleMode()}
                className="promo-btn"
              >
                SIGN UP
              </button>
            </div>
          </div>
        </div>

        {/* Register Section */}
        <div className={`auth-section register-section ${!isLogin ? 'active' : ''}`}>
          {/* Purple Section */}
          <div className="auth-promo">
            <div className="promo-content">
              <h3>Welcome Back!</h3>
              <p>Enter your personal details to use all of site features</p>
              <button
                type="button"
                onClick={() => handleToggleMode()}
                className="promo-btn"
              >
                SIGN IN
              </button>
            </div>
          </div>

          <div className="form-container">
            <h2>Create Account</h2>
            {error && <div className="error">{error}</div>}
            <form className="register-form" onSubmit={(e) => handleFormSubmit(e, false)}>
              <div className="form-group">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={() => handleBlur('username')}
                  placeholder="Name"
                  required
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="Email"
                  required
                />
              </div>

              <div className="form-group">
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="student">👨‍🎓 Student</option>
                  <option value="teacher">👨‍🏫 Teacher</option>
                </select>
              </div>

              {role === 'teacher' && (
                <div className="form-group">
                  <input
                    type="text"
                    value={teacherCode}
                    onChange={(e) => setTeacherCode(e.target.value)}
                    onBlur={() => handleBlur('teacherCode')}
                    placeholder="Teacher Code"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <div className="password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => handleBlur('password')}
                    placeholder="Password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️ Hide' : '🔒 Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="submit-btn register-btn"
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    <span>Loading...</span>
                  </>
                ) : (
                  '✨ SIGN UP'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
