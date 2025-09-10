import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Input from '../components/ui/Input';
import { memberService } from '../services/memberService';

function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as any)?.returnTo;
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    password: '',
    confirmPassword: '',
    phone: '',
    company: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setSubmitMessage('비밀번호가 일치하지 않습니다.');
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      const response = await memberService.register(formData);
      
      if (response.success) {
        setSubmitMessage('회원가입이 완료되었습니다! 로그인 페이지로 이동합니다.');
        setTimeout(() => {
          navigate('/login', { state: { returnTo } });
        }, 2000);
      } else {
        setSubmitMessage(response.error || '회원가입에 실패했습니다.');
      }
    } catch (error) {
      console.error('Register error:', error);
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
              회원가입
            </h1>
            <p className="text-gray-600">
              CoGrow에 오신 것을 환영합니다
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
                label="이름"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="홍길동"
                required
              />

              <Input
                label="비밀번호"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="6자 이상 입력해주세요"
                required
              />

              <Input
                label="비밀번호 확인"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                placeholder="비밀번호를 다시 입력해주세요"
                required
              />

              <Input
                label="연락처"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="010-1234-5678"
              />

              <Input
                label="회사명"
                type="text"
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                placeholder="(주)코그로우"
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
                {isSubmitting ? '가입 중...' : '회원가입'}
              </button>

              <div className="text-center">
                <span className="text-gray-600">이미 계정이 있으신가요? </span>
                <button
                  type="button"
                  onClick={() => navigate('/login', { state: { returnTo } })}
                  className="text-brand-600 font-semibold hover:text-brand-700 transition-colors"
                >
                  로그인하기
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default RegisterPage;