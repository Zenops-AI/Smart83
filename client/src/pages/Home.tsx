import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Briefcase, ArrowRight, Zap, Shield, Globe } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

/**
 * Home Page - Landing page for Smart83 job application platform
 */
export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Briefcase className="text-blue-600" size={28} />
            <span className="text-xl font-bold text-gray-900">Smart83</span>
          </div>
          <div className="flex gap-4">
            {isAuthenticated ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => navigate('/discover')}
                  className="gap-2"
                >
                  <Briefcase size={16} />
                  Discover Jobs
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => logout()}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
          Find Your Next Job
          <span className="block text-blue-600">The Smart Way</span>
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Swipe through job opportunities, apply offline, and get AI-powered career suggestions.
          All in one powerful platform.
        </p>
        {isAuthenticated ? (
          <Button
            size="lg"
            onClick={() => navigate('/discover')}
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2 text-lg px-8 py-6"
          >
            Start Discovering <ArrowRight size={20} />
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={() => (window.location.href = getLoginUrl())}
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2 text-lg px-8 py-6"
          >
            Get Started <ArrowRight size={20} />
          </Button>
        )}
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why Choose Smart83?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <Zap className="text-yellow-500 mb-4" size={32} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Swipe to Apply</h3>
              <p className="text-gray-600">
                Intuitive card-based interface makes browsing jobs fast and enjoyable. Swipe right to apply, left to pass.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <Shield className="text-green-500 mb-4" size={32} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Offline First</h3>
              <p className="text-gray-600">
                Browse and apply to jobs even without internet. Your applications sync automatically when you are back online.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <Globe className="text-blue-500 mb-4" size={32} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Powered</h3>
              <p className="text-gray-600">
                Get personalized job recommendations based on your profile and application history.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 py-16 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to find your dream job?</h2>
          <p className="text-blue-100 mb-8 text-lg">
            Join thousands of job seekers using Smart83 to land their next opportunity.
          </p>
          {isAuthenticated ? (
            <Button
              size="lg"
              onClick={() => navigate('/discover')}
              className="bg-white text-blue-600 hover:bg-gray-100 gap-2"
            >
              Start Swiping <ArrowRight size={20} />
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => (window.location.href = getLoginUrl())}
              className="bg-white text-blue-600 hover:bg-gray-100 gap-2"
            >
              Sign In Now <ArrowRight size={20} />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2026 Smart83. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
