import { useState } from 'react';
import axios from '../api/axiosConfig';
import { toast } from 'react-hot-toast';
import { Mail, ArrowLeft, Loader2, Send, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ForgotPassword() {
    const [step, setStep] = useState(1); // Step 1: Enter username, Step 2: Answer security question
    const [username, setUsername] = useState("");
    const [securityQuestion, setSecurityQuestion] = useState("");
    const [securityAnswer, setSecurityAnswer] = useState("");
    const [loading, setLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const navigate = useNavigate();

    const handleGetQuestion = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage("");

        try {
            const res = await axios.post('/auth/forgot-password', { username });
            const questions = res.data.securityQuestions || (res.data.securityQuestion ? [res.data.securityQuestion] : []);
            if (!questions.length) throw new Error('No security questions set for this account');
            const pickIndex = Math.floor(Math.random() * questions.length);
            setSecurityQuestion(questions[pickIndex]);
            setStep(2);
            toast.success("Security question retrieved!");
        } catch (err) {
            const serverMsg = err.response?.data?.message || "User not found or Server Error";
            setErrorMessage(serverMsg);
            toast.error(serverMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyAnswer = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage("");

        try {
            await axios.post('/auth/verify-security-answer', { 
                username, 
                securityQuestion,
                securityAnswer 
            });

            toast.success("Answer verified! We've sent a password reset link to the email associated with this account.");
            setIsSent(true);
        } catch (err) {
            const serverMsg = err.response?.data?.message || "Server Error";
            setErrorMessage(serverMsg);
            toast.error(serverMsg);
        } finally {
            setLoading(false);
        }
    };

    // Success state
    if (isSent) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <div className="max-w-md w-full bg-white p-10 rounded-6xl shadow-xl border border-slate-100 text-center">
                    <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Send size={32} className="animate-pulse" />
                    </div>
                        <h2 className="text-3xl font-black text-slate-900 mb-2">Check your email</h2>
                    <p className="text-slate-500 font-medium mb-8">
                        We've sent a password reset link to the email associated with this account. Please check your inbox and spam folder.
                    </p>
                    <button 
                        onClick={() => navigate('/login')}
                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition"
                    >
                        RETURN TO LOGIN
                    </button>
                    <p className="mt-6 text-sm text-slate-400 font-medium">
                        Didn't receive it? Check your <span className="font-bold">Spam folder</span>.
                    </p>
                </div>
            </div>
        );
    }

    // Step 2: Security Question
    if (step === 2) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <div className="max-w-md w-full bg-white p-8 rounded-6xl shadow-xl border border-slate-100">
                    <button 
                        onClick={() => { setStep(1); setSecurityAnswer(""); setErrorMessage(""); }} 
                        className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 mb-6 transition font-bold"
                    >
                        <ArrowLeft size={18} /> Back
                    </button>
                    
                        <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Security Question</h2>
                    <p className="text-slate-500 mb-8 font-medium">Answer your security question to verify your identity.</p>

                    <form onSubmit={handleVerifyAnswer} className="space-y-6">
                        {errorMessage && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md text-sm">{errorMessage}</div>
                        )}
                        
                        <div className="relative">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Your Question</label>
                            <div className="relative">
                                <HelpCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input 
                                    type="text" 
                                    value={securityQuestion}
                                    readOnly
                                    className="w-full pl-12 pr-4 py-4 bg-slate-100 border-2 border-transparent rounded-2xl text-slate-900 font-medium cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <div className="relative">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Your Answer</label>
                            <div className="relative">
                                <input 
                                    type="text" 
                                    placeholder="Enter your answer" 
                                    className="w-full pl-4 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-indigo-500 focus:bg-white transition-all text-slate-900 font-medium"
                                    value={securityAnswer}
                                    onChange={(e) => setSecurityAnswer(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 transition-all flex justify-center items-center disabled:opacity-50 active:translate-y-0"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : "VERIFY ANSWER"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // Step 1: Email entry
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
            <div className="max-w-md w-full bg-white p-8 rounded-6xl shadow-xl border border-slate-100">
                <button 
                    onClick={() => navigate('/login')} 
                    className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 mb-6 transition font-bold"
                >
                    <ArrowLeft size={18} /> Back to Login
                </button>
                
                    <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight italic">RESET</h2>
                <h2 className="text-2xl font-bold text-slate-700 mb-4 tracking-tight">PASSWORD</h2>
                <p className="text-slate-500 mb-8 font-medium">Enter your email and we'll ask a security question to verify your identity.</p>

                <form onSubmit={handleGetQuestion} className="space-y-6">
                    {errorMessage && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md text-sm">{errorMessage}</div>
                    )}
                    <div className="relative">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Your Username</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="your_username" 
                                className="w-full pl-4 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-indigo-500 focus:bg-white transition-all text-slate-900 font-medium"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 transition-all flex justify-center items-center disabled:opacity-50 active:translate-y-0"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : "GET SECURITY QUESTION"}
                    </button>
                </form>
            </div>
        </div>
    );
}