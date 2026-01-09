import { useState } from "react";
import axios from "../api/axiosConfig";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Calendar,
  Target,
  Ruler,
  Weight,
  Lock,
  ArrowLeft,
  Loader2,
  HelpCircle
} from "lucide-react";
import { toast } from "react-hot-toast";

const calculateAge = (dobString) => {
  if (!dobString) return "";
  const today = new Date();
  const birthDate = new Date(dobString);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age > 0 ? age.toString() : "";
};

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    age: "",
    weight: "",
    height: "",
    birthday: "",
    goal: "",
    password: "",
    confirmPassword: "",
    securityQuestions: ["", "", ""],
    securityAnswers: ["", "", ""],
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "birthday") {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        age: calculateAge(value),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const QUESTION_OPTIONS = [
    "What is your favorite color?",
    "What city were you born in?",
    "What is your mother's maiden name?",
    "What is the name of your first pet?",
    "What is your favorite book?",
    "What is your favorite hobby?",
    "What was the name of your elementary school?",
    "What was the model of your first car?",
  ];

  const handleQuestionChange = (index, value) => {
    setFormData((prev) => {
      const next = { ...prev };
      const arr = [...next.securityQuestions];
      arr[index] = value;
      next.securityQuestions = arr;
      return next;
    });
  };

  const handleAnswerChange = (index, value) => {
    setFormData((prev) => {
      const next = { ...prev };
      const arr = [...next.securityAnswers];
      arr[index] = value;
      next.securityAnswers = arr;
      return next;
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    if (!formData.goal) return toast.error("Please select a fitness goal");

    const usernameRegex = /^[a-zA-Z0-9_-]{3,20}$/;
    if (!usernameRegex.test(formData.username)) {
      setErrorMessage(
        "Username must be 3-20 characters (letters, numbers, underscore, dash only)"
      );
      return;
    }

    if (formData.birthday) {
      const b = new Date(formData.birthday);
      const today = new Date();
      if (isNaN(b.getTime())) {
        setErrorMessage("Invalid birthday");
        return;
      }
      if (b > today) {
        setErrorMessage("Birthday cannot be in the future");
        return;
      }
      const ageNum = Number(calculateAge(formData.birthday)) || 0;
      if (ageNum < 13) {
        setErrorMessage("You must be at least 13 years old to register");
        return;
      }
    }

    // Require three security questions and answers
    if (
      !formData.securityQuestions.every((q) => q && q.trim()) ||
      !formData.securityAnswers.every((a) => a && a.trim())
    ) {
      setErrorMessage("Please select and answer all three security questions");
      return;
    }

    setErrorMessage("");
    setLoading(true);

    try {
      const payload = {
        fullName: formData.fullName,
        username: formData.username.toLowerCase().trim(),
        password: formData.password,
        fitnessGoal: formData.goal,
        age: Number(formData.age),
        weightKg: Number(formData.weight),
        heightCm: Number(formData.height),
        dob: formData.birthday,
        securityQuestions: formData.securityQuestions,
        securityAnswers: formData.securityAnswers.map((a) => a.toLowerCase().trim()),
      };

      const res = await axios.post("/auth/register", payload);
      toast.success(res.data.message || "Registration successful!");
      navigate("/login");
    } catch (error) {
      const serverMessage = error.response?.data?.message;
      setErrorMessage(serverMessage || "Registration failed");
      toast.error(serverMessage || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-5xl shadow-xl p-8 border border-slate-100">
        <button
          onClick={() => navigate("/login")}
          className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 mb-6 font-bold"
        >
          <ArrowLeft size={18} /> Back
        </button>

        <h1 className="text-3xl font-black text-slate-900">Create Account</h1>
        <p className="text-slate-500 mb-8 font-medium">
          Start your fitness journey today.
        </p>

        <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {errorMessage && (
            <div className="md:col-span-2 bg-red-50 border border-red-200 text-red-700 p-3 rounded-md text-sm">
              {errorMessage}
            </div>
          )}

          {/* FULL NAME */}
          <div className="md:col-span-2 relative">
            <User className="absolute left-4 top-4 text-slate-400" size={18} />
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full Name"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
              required
            />
          </div>

          {/* USERNAME */}
          <div className="md:col-span-2 relative">
            <Mail className="absolute left-4 top-4 text-slate-400" size={18} />
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Username (3-20 characters)"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
              required
            />
          </div>

          {/* THREE SECURITY QUESTIONS */}
          <div className="md:col-span-2 grid grid-cols-1 gap-4">
            {formData.securityQuestions.map((q, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <HelpCircle className="absolute left-4 top-4 text-slate-400" size={18} />
                  <select
                    value={q}
                    onChange={(e) => handleQuestionChange(i, e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
                    required
                  >
                    <option value="">Select Security Question</option>
                    {QUESTION_OPTIONS.filter(opt => !formData.securityQuestions.includes(opt) || formData.securityQuestions[i] === opt)
                      .map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                  </select>
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-4 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={formData.securityAnswers[i]}
                    onChange={(e) => handleAnswerChange(i, e.target.value)}
                    placeholder={`Answer for question ${i + 1}`}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
                    required
                  />
                </div>
              </div>
            ))}
          </div>

          {/* BIRTHDAY */}
          <div className="relative">
            <Calendar className="absolute left-4 top-4 text-slate-400" size={18} />
            <input
              type="date"
              name="birthday"
              value={formData.birthday}
              onChange={handleChange}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
              required
            />
          </div>

          {/* AGE */}
          <div className="relative">
            <div className="absolute left-4 top-4 text-slate-400 text-[10px] font-black uppercase">
              Age
            </div>
            <input
              type="number"
              name="age"
              value={formData.age}
              readOnly
              className="w-full pl-16 pr-4 py-4 bg-slate-100 rounded-2xl font-bold text-indigo-600 cursor-not-allowed"
            />
          </div>

          {/* WEIGHT */}
          <div className="relative">
            <Weight className="absolute left-4 top-4 text-slate-400" size={18} />
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              placeholder="Weight (kg)"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
            />
          </div>

          {/* HEIGHT */}
          <div className="relative">
            <Ruler className="absolute left-4 top-4 text-slate-400" size={18} />
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              placeholder="Height (cm)"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
            />
          </div>

          {/* GOAL */}
          <div className="md:col-span-2 relative">
            <Target className="absolute left-4 top-4 text-slate-400" size={18} />
            <select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
              required
            >
              <option value="">Select Fitness Goal</option>
              <option value="Weight Loss">Weight Loss</option>
              <option value="Muscle Gain">Muscle Gain</option>
              <option value="Strength Gain">Strength Gain</option>
              <option value="General Fitness">General Fitness</option>
            </select>
          </div>

          {/* PASSWORD */}
          <div className="relative">
            <Lock className="absolute left-4 top-4 text-slate-400" size={18} />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
              required
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="relative">
            <Lock className="absolute left-4 top-4 text-slate-400" size={18} />
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none"
              required
            />
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-2 py-4 bg-indigo-600 text-white rounded-2xl font-black flex justify-center items-center hover:bg-indigo-700 transition-colors"
          >
            {loading ? <Loader2 className="animate-spin" /> : "CREATE ACCOUNT"}
          </button>
        </form>
      </div>
    </div>
  );
}