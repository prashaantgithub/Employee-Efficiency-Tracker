import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "East Timor", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
  "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, registerCompany } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isValid } } = useForm({ mode: 'onChange' });
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Watch company name to conditionally show custom input
  const selectedCompany = watch("companyName");

  const onSubmit = async (data) => {
    try {
      setServerError('');
      if (isRegistering) {
        if (data.companyName === 'Others') {
          if (!data.customCompanyName) {
              setServerError("Please enter your company name.");
              return;
          }
          data.companyName = data.customCompanyName.toUpperCase();
        }
        await registerCompany(data);
        setIsRegistering(false);
        alert('Registration successful! Please login.');
      } else {
        const user = await login(data.email, data.password);
        if (user.role === 'COMPANY_ADMIN') navigate('/admin');
        else if (user.role === 'TEAM_ADMIN') navigate('/team-lead');
        else navigate('/dashboard');
      }
    } catch (error) {
      setServerError(error.response?.data?.detail || 'An error occurred');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          {isRegistering ? 'Register Company' : 'Sign in to your account'}
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            {isRegistering && (
              <>
                <div>
                  <label className="label-text">Company Name <span className="text-red-500">*</span></label>
                  <select 
                    {...register("companyName", { required: true })}
                    className="input-field"
                  >
                    <option value="">Select Company</option>
                    <option value="TechCorp">TechCorp</option>
                    <option value="BizSol">BizSol</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                {selectedCompany === 'Others' && (
                  <div>
                    <label className="label-text">Enter Company Name (Caps Only) <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      placeholder="MY COMPANY LLC"
                      {...register("customCompanyName", { required: true })}
                      className="input-field uppercase"
                      onChange={(e) => {
                          e.target.value = e.target.value.toUpperCase();
                      }}
                    />
                  </div>
                )}
                
                <div>
                  <label className="label-text">Industry <span className="text-red-500">*</span></label>
                  <select {...register("industry", { required: true })} className="input-field">
                    <option value="">Select Industry</option>
                    <option value="IT">IT</option>
                    <option value="Finance">Finance</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Education">Education</option>
                    <option value="Retail">Retail</option>
                    <option value="Manufacturing">Manufacturing</option>
                  </select>
                </div>

                <div>
                   <label className="label-text">Company Size <span className="text-red-500">*</span></label>
                   <select {...register("companySize", { required: true })} className="input-field">
                     <option value="">Select Size</option>
                     <option value="1-10">1-10</option>
                     <option value="11-50">11-50</option>
                     <option value="51-200">51-200</option>
                     <option value="500+">500+</option>
                   </select>
                </div>

                <div>
                   <label className="label-text">Country <span className="text-red-500">*</span></label>
                   <select {...register("country", { required: true })} className="input-field">
                     <option value="">Select Country</option>
                     {COUNTRIES.map(c => (
                         <option key={c} value={c}>{c}</option>
                     ))}
                   </select>
                </div>

                <div>
                  <label className="label-text">Admin Name <span className="text-red-500">*</span></label>
                  <input type="text" {...register("fullName", { required: true })} className="input-field" />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="label-text">
                Email address <span className="text-red-500">*</span>
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register("email", { required: true })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label-text">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegistering ? "new-password" : "current-password"}
                  {...register("password", { required: true })}
                  className="input-field pr-10"
                />
                <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPassword(!showPassword)}
                >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {serverError && (
              <div className="text-red-600 text-sm">{serverError}</div>
            )}

            <div>
              <button 
                type="submit" 
                disabled={!isValid}
                className={`w-full btn-primary ${!isValid ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isRegistering ? 'Register' : 'Sign in'}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">
                  Or
                </span>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={() => {
                    setIsRegistering(!isRegistering);
                    setServerError('');
                }}
                className="w-full btn-secondary"
              >
                {isRegistering ? 'Already have an account? Sign in' : 'Register new company'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}