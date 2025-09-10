import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isLoggedIn, isAdmin, getStoredUser, logout } from '../utils/auth';
// @ts-ignore
import heroBg from '../assets/hero-bg.png';

function Homepage() {
  const [showHeader, setShowHeader] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mouseAtTop, setMouseAtTop] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const loggedIn = isLoggedIn();
  const adminUser = isAdmin();
  const user = getStoredUser();

  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = window.innerHeight;
      setShowHeader(window.scrollY > heroHeight * 0.8);
    };

    const handleMouseMove = (e: MouseEvent) => {
      // 마우스가 화면 상단 100px 이내에 있고, 히어로 섹션에 있을 때만 헤더 표시
      const isAtTop = e.clientY <= 100;
      const isInHeroSection = window.scrollY <= window.innerHeight * 0.8;
      setMouseAtTop(isAtTop && isInHeroSection);
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  const handleInquiryClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (loggedIn) {
      navigate('/inquiry');
    } else {
      setShowLoginModal(true);
    }
  };

  const handleModalChoice = (choice: 'login' | 'guest') => {
    setShowLoginModal(false);
    if (choice === 'login') {
      navigate('/login', { state: { returnTo: '/inquiry' } });
    } else {
      navigate('/inquiry');
    }
  };

  const navItems = [
    { name: '홈', path: '/' },
    { name: '포트폴리오', path: '/portfolio' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Sticky Header */}
      <header 
        className={`fixed top-0 left-0 right-0 bg-white shadow-sm border-b border-gray-100 z-50 transition-transform duration-300 ${
          showHeader || mouseAtTop ? 'translate-y-0' : '-translate-y-full'
        }`}
        style={{fontFamily: 'Suit, system-ui, sans-serif'}}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="text-2xl font-bold bg-brand-gradient bg-clip-text text-transparent">
                CoGrow
              </div>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    location.pathname === item.path
                      ? 'text-brand-600 bg-brand-50'
                      : 'text-gray-600 hover:text-brand-600 hover:bg-brand-50'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              <button
                onClick={handleInquiryClick}
                className="px-3 py-2 rounded-lg font-medium text-gray-600 hover:text-brand-600 hover:bg-brand-50 transition-all duration-200"
              >
                프로젝트 문의
              </button>
            </nav>

            {/* User Menu / CTA Button */}
            <div className="flex items-center space-x-4">
              {loggedIn ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-brand-600 transition-colors"
                  >
                    <span className="font-medium">{user?.name}</span>
                    {adminUser && (
                      <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                        관리자
                      </span>
                    )}
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                      {adminUser && (
                        <Link
                          to="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          관리자 대시보드
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        로그아웃
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/login"
                    className="text-gray-600 hover:text-brand-600 font-medium transition-colors"
                  >
                    로그인
                  </Link>
                  <Link
                    to="/register"
                    className="bg-brand-gradient text-white px-4 py-2 rounded-full font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
                  >
                    회원가입
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button className="text-gray-600 hover:text-brand-600 p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section 
        className="relative min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/20 to-brand-blue/20"></div>
        
        {/* Content */}
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">

          
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            아이디어를<br />
            <span className="text-brand-blue mt-4">비즈니스로 연결하는</span><br />
            <span className="text-brand-purple mt-4">디지털 파트너</span>
          </h1>
          
          <p className="text-gray-300 md:text-2xl mt-20 opacity-90 leading-relaxed">
            단순한 개발을 넘어서, 당신의 비지니스가 성장할 수 있도록<br />
            전략수립부터 구현, 지속적인 개선까지 함께합니다
          </p>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-brand-600 mb-6">
              우리가 다른 이유
            </h2>
            <p className="text-xl mt-12 text-gray-600">
              수많은 개발팀 중에서 저희를 선택해야 하는 명확한 이유가 있습니다
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-brand-gradient rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zM4 18v-4h2v4h12v-4h2v4c0 1.11-.89 2-2 2H6c-1.11 0-2-.89-2-2zM18 7H6c-1.11 0-2 .89-2 2v3h2V9h12v3h2V9c0-1.11-.89-2-2-2z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-center mb-4 text-gray-800">
                사용자 경험 우선
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                기능 중심이 아닌 사용자 중심으로 생각합니다. 실제 고객이 직관적이고 즐겁게 이용할 수 있는 서비스를 설계합니다.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-brand-gradient rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6h-6z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-center mb-4 text-gray-800">
                비즈니스 성장 동반
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                예쁘 화면을 만드는 것이 목표가 아닙니다. 실제 매출과 성장으로 이어지는 디지털 자산을 구축해드립니다.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-brand-gradient rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-center mb-4 text-gray-800">
                장기적 파트너십
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                프로젝트 납품으로 끝나지 않습니다. 지속적인 개선과 확장을 통해 함께 성장하는 진정한 파트너가 되겠습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-brand-gradient">
        <div className="max-w-4xl mx-auto text-center text-white">
          <div className="inline-block bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-8">
            <span className="text-sm font-medium">지금 시작하세요</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
            성공하는 디지털 경험을<br />
            함께 만들어보세요
          </h2>
          
          <p className="text-xl mb-8 opacity-90 leading-relaxed">
            아이디어가 있으시다면, 그 다음은 저희가 책임지겠습니다.<br />
            무료 상담으로 가능성을 확인해보세요.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={handleInquiryClick}
              className="bg-white text-brand-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-50 transition-colors inline-flex items-center"
            >
              무료 상담 시작하기
              <svg className="ml-2 w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row gap-8 justify-center items-center text-sm opacity-75">
            <span>평균 응답시간: 24시간 이내</span>
            <span className="hidden sm:block">•</span>
            <span>상담 전화 무료</span>
            <span className="hidden sm:block">•</span>
            <span>맞춤 제안서 제공</span>
          </div>
        </div>
      </section>

      {/* Login Choice Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">
              견적 문의 방식을 선택해주세요
            </h2>
            <p className="text-gray-600 mb-6 text-center">
              로그인 후 문의하시면 진행 상황을 확인하실 수 있습니다.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => handleModalChoice('login')}
                className="bg-brand-gradient text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 w-full"
              >
                로그인 후 문의하기
              </button>
              <button
                onClick={() => handleModalChoice('guest')}
                className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors w-full"
              >
                비회원으로 문의하기
              </button>
            </div>
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Homepage;