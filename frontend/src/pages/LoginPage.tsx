import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Input from '../components/ui/Input';
import { memberService } from '../services/memberService';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as any)?.returnTo;
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      const response = await memberService.login(formData);
      
      if (response.success) {
        // 로그인 정보 저장 (localStorage에 임시 저장)
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.member));
        
        setSubmitMessage('로그인이 완료되었습니다!');
        
        // 리다이렉트 처리: returnTo가 있으면 해당 페이지로, 없으면 기본 페이지로
        const isAdmin = response.data.member.role === 'admin';
        const redirectTo = returnTo || (isAdmin ? '/admin' : '/');
        setTimeout(() => {
          navigate(redirectTo);
        }, 1000);
      } else {
        setSubmitMessage(response.error || '로그인에 실패했습니다.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setSubmitMessage('네트워크 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              로그인
            </h1>
            <p className="text-gray-600">
              계정에 로그인하여 서비스를 이용하세요
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-2xl p-8 shadow-sm space-y-6">
              <Input
                label="이메일"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="example@email.com"
                required
              />

              <Input
                label="비밀번호"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="비밀번호를 입력해주세요"
                required
              />
            </div>

            {/* 제출 메시지 */}
            {submitMessage && (
              <div className={`text-center p-4 rounded-lg ${
                submitMessage.includes('완료') 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                {submitMessage}
              </div>
            )}

            {/* 제출 버튼 */}
            <div className="space-y-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-4 rounded-full font-bold text-lg transition-all duration-300 ${
                  isSubmitting 
                    ? 'bg-gray-400 cursor-not-allowed text-gray-600'
                    : 'bg-brand-gradient text-white hover:shadow-lg transform hover:-translate-y-1'
                }`}
              >
                {isSubmitting ? '로그인 중...' : '로그인'}
              </button>

              <div className="text-center">
                <span className="text-gray-600">계정이 없으신가요? </span>
                <button
                  type="button"
                  onClick={() => navigate('/register', { state: { returnTo } })}
                  className="text-brand-600 font-semibold hover:text-brand-700 transition-colors"
                >
                  회원가입하기
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default LoginPage;