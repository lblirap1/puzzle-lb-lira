import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowLeft, Eye, EyeOff, Facebook, LogIn } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { playTouchSound } from '@/utils/audioUtils';
import withTranslation from '@/hoc/withTranslation';

const Auth = ({ t }: { t: (key: string) => string }) => {
  const navigate = useNavigate();
  const { signIn, signUp, resetPassword, signInWithGoogle, signInWithFacebook } = useAuth();
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('signin');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    playTouchSound();
    
    if (!email || !password) {
      return;
    }
    
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    playTouchSound();
    
    if (!email || !password || password !== confirmPassword) {
      return;
    }
    
    setLoading(true);
    try {
      await signUp(email, password, name);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    playTouchSound();
    
    if (!resetEmail) {
      return;
    }
    
    setLoading(true);
    try {
      await resetPassword(resetEmail);
      setShowForgotPassword(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSignInWithGoogle = async () => {
    playTouchSound();
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error(error);
    }
  };
  
  const handleSignInWithFacebook = async () => {
    playTouchSound();
    try {
      await signInWithFacebook();
    } catch (error) {
      console.error(error);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 flex items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <Button
          variant="ghost"
          className="flex items-center gap-2"
          onClick={() => {
            playTouchSound();
            navigate('/settings');
          }}
        >
          <ArrowLeft size={20} />
          <span>{t('back')}</span>
        </Button>
      </div>
      
      {showForgotPassword ? (
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader>
            <CardTitle>{t('resetPassword')}</CardTitle>
            <CardDescription>
              {t('enterEmailToReset')}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleResetPassword}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">{t('email')}</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder={t('enterYourEmail')}
                    className="pl-10"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-col space-y-4">
              <Button type="submit" className="w-full" disabled={loading} onClick={playTouchSound}>
                {loading ? t('sending') : t('sendResetLink')}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  playTouchSound();
                  setShowForgotPassword(false);
                }}
              >
                {t('backToSignIn')}
              </Button>
            </CardFooter>
          </form>
        </Card>
      ) : (
        <Card className="w-full max-w-md shadow-lg">
          <Tabs
  value={activeTab}
  onValueChange={(val) => {
    playTouchSound();
    setActiveTab(val);
  }}
  className="w-full "
>
            <TabsList className="grid w-full grid-cols-2 ">
              <TabsTrigger value="signin" >{t('signIn')}</TabsTrigger>
              <TabsTrigger value="signup" >{t('signUp')}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="signin">
              <form onSubmit={handleSignIn}>
                <CardHeader>
                  <CardTitle>{t('welcomeBack')}</CardTitle>
                  <CardDescription>{t('signInToContinue')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">{t('email')}</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <Input
                        id="email"
                        type="email"
                        placeholder={t('enterYourEmail')}
                        className="pl-10"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label htmlFor="password">{t('password')}</Label>
                      <Button
                        type="button"
                        variant="link"
                        className="p-0 h-auto text-sm"
                        onClick={() => {
                          playTouchSound();
                          setShowForgotPassword(true);
                        }}
                      >
                        {t('forgotPassword')}
                      </Button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder={t('enterYourPassword')}
                        className="pl-10"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                        onClick={() => {
                          playTouchSound();
                          setShowPassword(!showPassword);
                        }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </Button>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="primary-button w-full  hover:text-gold hover:bg-black"
                    disabled={loading}
                    onClick={playTouchSound}
                  >
                    {loading ? t('signingIn') : t('signIn')}
                  </Button>
                  <div className="relative flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                    </div>
                    <div className="relative bg-white dark:bg-gray-900 px-4 text-sm text-gray-500">
                      {t('orContinueWith')}
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <div className="grid grid-cols-1 gap-2 w-full">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => { playTouchSound(); handleSignInWithGoogle(); }}
                        className="flex items-center justify-center gap-4 w-full hover:border-gold hover:bg-black hover:text-gold"
                      >
                        <FcGoogle size={20} />
                        {t('google')}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={handleSignUp}>
                <CardHeader>
                  <CardTitle>{t('createAccount')}</CardTitle>
                  <CardDescription>{t('signUpToGetStarted')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">{t('name')}</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder={t('enterYourName')}
                        className="pl-10"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">{t('email')}</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder={t('enterYourEmail')}
                        className="pl-10"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">{t('password')}</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        placeholder={t('createPassword')}
                        className="pl-10"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                        onClick={() => {
                          playTouchSound();
                          setShowPassword(!showPassword);
                        }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">{t('confirmPassword')}</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <Input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        placeholder={t('confirmYourPassword')}
                        className="pl-10"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </div>
                    {password !== confirmPassword && confirmPassword && (
                      <p className="text-sm text-red-500">{t('passwordsDoNotMatch')}</p>
                    )}
                  </div>
                  <Button 
                    type="submit" 
                    className="primary-button w-full  hover:text-gold hover:bg-black" 
                    onClick={
                          playTouchSound }
                    disabled={loading || (password !== confirmPassword && !!confirmPassword)}
                  >
                    {loading ? t('signingUp') : t('signUp')}
                  </Button>
                  <div className="relative flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                    </div>
                    <div className="relative bg-white dark:bg-gray-900 px-4 text-sm text-gray-500">
                      {t('orContinueWith')}
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <div className="grid grid-cols-1 gap-2 w-full">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => { playTouchSound(); handleSignInWithGoogle(); }}
                        className="flex items-center justify-center gap-4 w-full hover:border-gold hover:bg-black hover:text-gold"
                        style={{ minWidth: 0 }}
                      >
                        <FcGoogle size={28} />
                        Google
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </form>
            </TabsContent>
          </Tabs>
        </Card>
      )}
    </div>
  );
};

// export default Auth;
export default withTranslation(Auth);