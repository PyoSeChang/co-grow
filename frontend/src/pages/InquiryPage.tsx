import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import RadioButton from '../components/ui/RadioButton';
import CheckBox from '../components/ui/CheckBox';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import { apiService, ProjectInquiryRequest } from '../services/api';
import { isLoggedIn, getStoredUser } from '../utils/auth';

function InquiryPage() {
  const loggedIn = isLoggedIn();
  const user = getStoredUser();
  
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    projectDescription: '',
    projectType: '',
    projectTypeOther: '',
    design: '',
    basicFeatures: [] as string[],
    additionalFeatures: [] as string[],
    customFeatures: [] as string[],
    pages: [] as Array<{name: string, description: string}>,
    additionalRequests: ''
  });

  const [customFeatureInput, setCustomFeatureInput] = useState('');
  const [pageInputs, setPageInputs] = useState([{name: '', description: ''}]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // 로그인한 사용자 정보로 자동 채우기
  useEffect(() => {
    if (loggedIn && user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        company: user.company || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [loggedIn, user]);

  // 폼 데이터 변경 감지
  useEffect(() => {
    const hasContent = 
      formData.name.trim() ||
      formData.company.trim() ||
      formData.email.trim() ||
      formData.phone.trim() ||
      formData.projectDescription.trim() ||
      formData.projectType ||
      formData.design ||
      formData.basicFeatures.length > 0 ||
      formData.additionalFeatures.length > 0 ||
      formData.customFeatures.length > 0 ||
      pageInputs.some(page => page.name.trim() || page.description.trim()) ||
      formData.additionalRequests.trim();
      
    setHasUnsavedChanges(hasContent);
  }, [formData, pageInputs]);

  // beforeunload 이벤트로 나가기 방지
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Validation 함수
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string): boolean => {
    if (!phone) return true; // 선택 사항이므로 비어있어도 됨
    const phoneRegex = /^[0-9-+()\s]{10,15}$/;
    return phoneRegex.test(phone);
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.name.trim()) {
      errors.name = '이름을 입력해주세요.';
    }
    
    if (!formData.email.trim()) {
      errors.email = '이메일을 입력해주세요.';
    } else if (!validateEmail(formData.email)) {
      errors.email = '올바른 이메일 형식을 입력해주세요.';
    }
    
    if (formData.phone && !validatePhone(formData.phone)) {
      errors.phone = '올바른 전화번호 형식을 입력해주세요.';
    }
    
    if (!formData.projectDescription.trim()) {
      errors.projectDescription = '프로젝트 설명을 입력해주세요.';
    }
    
    if (!formData.projectType) {
      errors.projectType = '프로젝트 타입을 선택해주세요.';
    }
    
    if (!formData.design) {
      errors.design = '디자인 옵션을 선택해주세요.';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({...prev, [field]: value}));
  };

  const handleCheckboxChange = (field: 'basicFeatures' | 'additionalFeatures', value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...prev[field], value]
        : prev[field].filter(item => item !== value)
    }));
  };

  const addCustomFeature = () => {
    if (customFeatureInput.trim()) {
      setFormData(prev => ({
        ...prev,
        customFeatures: [...prev.customFeatures, customFeatureInput.trim()]
      }));
      setCustomFeatureInput('');
    }
  };

  const addPage = () => {
    setPageInputs(prev => [...prev, {name: '', description: ''}]);
  };

  const updatePageInput = (index: number, field: 'name' | 'description', value: string) => {
    setPageInputs(prev => prev.map((page, i) => 
      i === index ? {...page, [field]: value} : page
    ));
  };

  const removePage = (index: number) => {
    setPageInputs(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setSubmitMessage('입력 정보를 확인해주세요.');
      return;
    }
    
    setIsSubmitting(true);
    setSubmitMessage('');
    setValidationErrors({});

    try {
      // 폼 데이터 변환
      const requestData: ProjectInquiryRequest = {
        name: formData.name,
        company: formData.company || undefined,
        email: formData.email,
        phone: formData.phone || undefined,
        memberId: loggedIn && user ? user.id : undefined,
        projectDescription: formData.projectDescription,
        projectType: formData.projectType,
        projectTypeOther: formData.projectTypeOther || undefined,
        design: formData.design,
        basicFeatures: formData.basicFeatures,
        additionalFeatures: formData.additionalFeatures,
        customFeatures: formData.customFeatures,
        pages: pageInputs.filter(page => page.name.trim() || page.description.trim()),
        additionalRequests: formData.additionalRequests || undefined,
      };

      const response = await apiService.createInquiry(requestData);
      
      if (response.success) {
        setSubmitMessage('견적 문의가 성공적으로 제출되었습니다!');
        setHasUnsavedChanges(false); // 제출 완료시 변경사항 플래그 해제
        // 폼 초기화 (로그인한 사용자 정보는 유지)
        setFormData({
          name: loggedIn && user ? user.name || '' : '',
          company: loggedIn && user ? user.company || '' : '',
          email: loggedIn && user ? user.email || '' : '',
          phone: loggedIn && user ? user.phone || '' : '',
          projectDescription: '',
          projectType: '',
          projectTypeOther: '',
          design: '',
          basicFeatures: [],
          additionalFeatures: [],
          customFeatures: [],
          pages: [],
          additionalRequests: ''
        });
        setPageInputs([{name: '', description: ''}]);
        setCustomFeatureInput('');
        setValidationErrors({});
      } else {
        setSubmitMessage(response.error || '문의 제출에 실패했습니다.');
      }
    } catch (error) {
      console.error('Submit error:', error);
      setSubmitMessage('네트워크 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-brand-600 mb-4">
            프로젝트 견적 문의
          </h1>
          <p className="text-xl text-gray-600">
            프로젝트에 대한 자세한 정보수집, 맞춤 견적을 제공해드립니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 기본 정보 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">기본 정보 <span className="text-red-500">*</span></h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Input
                  label="이름"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="홍길동"
                  required
                />
                {validationErrors.name && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.name}</p>
                )}
              </div>
              
              <div>
                <Input
                  label="회사명"
                  type="text"
                  value={formData.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                  placeholder="(주)코그로우"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div>
                <Input
                  label="이메일"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="example@email.com"
                  required
                />
                {validationErrors.email && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.email}</p>
                )}
              </div>
              
              <div>
                <Input
                  label="전화번호"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="010-1234-5678 (선택사항)"
                />
                {validationErrors.phone && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.phone}</p>
                )}
              </div>
            </div>
          </div>

          {/* 프로젝트 개요 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">프로젝트 개요 <span className="text-red-500">*</span></h2>
            
            <Textarea
              value={formData.projectDescription}
              onChange={(e) => handleInputChange('projectDescription', e.target.value)}
              placeholder="어떤 프로젝트인지 간단히 설명해주세요"
              rows={4}
              required
            />
            {validationErrors.projectDescription && (
              <p className="text-red-500 text-sm mt-1">{validationErrors.projectDescription}</p>
            )}
          </div>

          {/* 프로젝트 타입 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">프로젝트 타입 <span className="text-red-500">*</span></h2>
            
            <div className="space-y-3">
              {[
                {value: 'publishing', label: '퍼블리싱 (HTML/CSS/JS)'},
                {value: 'website', label: '웹사이트 (CMS 기반)'},
                {value: 'webapp', label: '웹앱 (React/Vue 등)'},
                {value: 'saas', label: 'SaaS 플랫폼'},
                {value: 'other', label: '기타'}
              ].map((option) => (
                <RadioButton
                  key={option.value}
                  name="projectType"
                  value={option.value}
                  checked={formData.projectType === option.value}
                  onChange={(value) => handleInputChange('projectType', value)}
                  label={option.label}
                />
              ))}
            </div>
            
            {validationErrors.projectType && (
              <p className="text-red-500 text-sm mt-2">{validationErrors.projectType}</p>
            )}
            
            {formData.projectType === 'other' && (
              <div className="mt-4">
                <Input
                  type="text"
                  value={formData.projectTypeOther}
                  onChange={(e) => handleInputChange('projectTypeOther', e.target.value)}
                  placeholder="기타 프로젝트 유형을 입력해주세요"
                />
              </div>
            )}
          </div>

          {/* 디자인 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">디자인 <span className="text-red-500">*</span></h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {value: 'has_design', label: '디자인 시안 있음'},
                {value: 'need_design', label: '디자인부터 필요'}
              ].map((option) => (
                <RadioButton
                  key={option.value}
                  name="design"
                  value={option.value}
                  checked={formData.design === option.value}
                  onChange={(value) => handleInputChange('design', value)}
                  label={option.label}
                />
              ))}
            </div>
            
            {validationErrors.design && (
              <p className="text-red-500 text-sm mt-2">{validationErrors.design}</p>
            )}
          </div>

          {/* 필수 기능 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">필수 기능</h2>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-4">
                기본 기능 (복수선택)
              </label>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  '반응형', '로그인',
                  '데이터베이스', '관리자 페이지'
                ].map((feature) => (
                  <CheckBox
                    key={feature}
                    id={`basic_${feature}`}
                    checked={formData.basicFeatures.includes(feature)}
                    onChange={(checked) => handleCheckboxChange('basicFeatures', feature, checked)}
                    label={feature}
                  />
                ))}
              </div>

              {/* 더 보기 기능들 */}
              <div className="mt-6">
                <details className="group">
                  <summary className="flex items-center justify-between cursor-pointer p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className="text-brand-600 font-semibold">더 많은 기능 보기</span>
                    <svg className="w-5 h-5 text-brand-600 transition-transform group-open:rotate-180" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </summary>
                  
                  <div className="mt-4 grid md:grid-cols-3 gap-4">
                    {[
                      'API 연동', '보안 강화', '결제 시스템',
                      '소셜 로그인', '본문 추가', '소셜 공유',
                      '이벤트 배송', '파일 업로드', '지도 연동',
                      '댓글·평점', '게시판', '검색 기능',
                      '푸시 알림', '이메일 발송'
                    ].map((feature) => (
                      <CheckBox
                        key={feature}
                        id={`additional_${feature}`}
                        checked={formData.additionalFeatures.includes(feature)}
                        onChange={(checked) => handleCheckboxChange('additionalFeatures', feature, checked)}
                        label={feature}
                      />
                    ))}
                  </div>
                </details>
              </div>

              {/* 기타 필요한 기능 */}
              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  기타 필요한 기능
                </label>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      type="text"
                      value={customFeatureInput}
                      onChange={(e) => setCustomFeatureInput(e.target.value)}
                      placeholder="예: 실시간 알림, 파일 업로드, 지도 연동 등"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addCustomFeature}
                    className="px-4 py-3 bg-brand-100 text-brand-700 rounded-lg hover:bg-brand-200 transition-colors font-semibold whitespace-nowrap"
                  >
                    + 추가
                  </button>
                </div>
                
                {formData.customFeatures.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {formData.customFeatures.map((feature, index) => (
                      <span key={index} className="inline-flex items-center px-3 py-1 bg-brand-100 text-brand-700 rounded-full text-sm">
                        {feature}
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            customFeatures: prev.customFeatures.filter((_, i) => i !== index)
                          }))}
                          className="ml-2 text-brand-500 hover:text-brand-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 페이지 구성 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">페이지 구성</h2>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-4">
                필요한 페이지들을 입력해주세요 <span className="text-red-500">*</span>
              </label>
              
              {pageInputs.map((page, index) => (
                <div key={index} className="mb-4 p-4 border border-gray-200 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-semibold text-gray-700">페이지 {index + 1}</span>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => removePage(index)}
                        className="text-red-500 hover:text-red-700 text-sm font-semibold"
                      >
                        삭제
                      </button>
                    )}
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      type="text"
                      placeholder="페이지 이름 (예: 메인페이지)"
                      value={page.name}
                      onChange={(e) => updatePageInput(index, 'name', e.target.value)}
                    />
                    <Input
                      type="text"
                      placeholder="간단한 설명 (예: 회사 소개 및 주요 서비스 소개)"
                      value={page.description}
                      onChange={(e) => updatePageInput(index, 'description', e.target.value)}
                    />
                  </div>
                </div>
              ))}
              
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={addPage}
                  className="px-6 py-3 bg-brand-50 text-brand-600 rounded-lg hover:bg-brand-100 transition-colors font-semibold flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  페이지 추가
                </button>
              </div>
            </div>
          </div>

          {/* 기타 요청사항 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">기타 요청사항</h2>
            
            <Textarea
              label="추가 요청사항"
              value={formData.additionalRequests}
              onChange={(e) => handleInputChange('additionalRequests', e.target.value)}
              placeholder="특별한 요청사항이나 참고할 만한 사이트가 있다면 알려주세요 (선택사항)"
              rows={4}
            />
          </div>

          {/* 제출 메시지 */}
          {submitMessage && (
            <div className={`text-center p-4 rounded-lg ${
              submitMessage.includes('성공') 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {submitMessage}
            </div>
          )}

          {/* 제출 버튼 */}
          <div className="text-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-12 py-4 text-white rounded-full font-bold text-lg transition-all duration-300 ${
                isSubmitting 
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-brand-gradient hover:shadow-lg transform hover:-translate-y-1'
              }`}
            >
              {isSubmitting ? '제출 중...' : '견적 문의 제출하기'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </Layout>
  );
}

export default InquiryPage;