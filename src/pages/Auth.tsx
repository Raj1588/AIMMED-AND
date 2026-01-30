import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Stethoscope } from "lucide-react";
import PasswordReset from "@/components/PasswordReset";


const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("doctor");
  const [specialization, setSpecialization] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [labTechnicianEmail, setLabTechnicianEmail] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [awaitingEmailConfirm, setAwaitingEmailConfirm] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Check if this is a password reset
  const isPasswordReset = searchParams.get('type') === 'recovery';

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      // Do not redirect during password recovery; let user reset password first
      if (!isPasswordReset && session) {
        // Ensure admin role exists (idempotent)
        await supabase.rpc("ensure_admin_role");
        // Check if user is admin
        const { data: isAdmin } = await supabase.rpc("is_admin");
        navigate(isAdmin ? "/admin" : "/dashboard");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, isPasswordReset]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Check if user account is active before allowing login
      if (data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('is_active')
          .eq('user_id', data.user.id)
          .single();

        if (profileError) {
          console.error('Error checking account status:', profileError);
          // Continue with login if we can't check status
        } else if (profile && !profile.is_active) {
          // Account is deactivated - force logout
          await supabase.auth.signOut();
          toast({
            variant: "destructive",
            title: "Account Deactivated",
            description: "Your account has been deactivated by the administrator. Please contact support.",
          });
          setIsLoading(false);
          return;
        }
      }

      // Ensure admin role exists (idempotent) and redirect accordingly
      await supabase.rpc("ensure_admin_role");
      const { data: isAdmin } = await supabase.rpc("is_admin");
      navigate(isAdmin ? "/admin" : "/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error signing in",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast({
        variant: "destructive",
        title: "Email required",
        description: "Please enter your email address first.",
      });
      return;
    }

    setIsLoading(true);
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth?type=recovery`,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } else {
      toast({
        title: "Password reset email sent",
        description: "Check your email for the password reset link. Click the link to reset your password.",
      });
    }

    setIsLoading(false);
  };

  const handleResendConfirmation = async () => {
    setIsLoading(true);
    try {
      const redirectUrl = `${window.location.origin}/auth`;
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: pendingEmail || email,
        options: { emailRedirectTo: redirectUrl }
      });
      if (error) throw error;
      toast({ title: 'Confirmation email sent', description: 'Check your inbox and spam folder.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Failed to resend', description: error.message });
    } finally {
      setIsLoading(false);
    }
  };


  const handleSignUp = async () => {
    setIsLoading(true);

    // Check if user already exists by email
    const { data: existingUser } = await supabase.auth.getUser();
    if (existingUser.user) {
      toast({
        variant: "destructive",
        title: "Already signed in",
        description: "You are already signed in. Redirecting to dashboard.",
      });
      navigate("/dashboard");
      setIsLoading(false);
      return;
    }

    // Check if email is already registered
    const { data: authUser, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: 'dummy-check-password'
    });
    
    if (!authError || authError.message.includes("Invalid login credentials")) {
      // Continue with signup - email is available
    } else if (authError.message.includes("Email not confirmed")) {
      toast({
        variant: "destructive", 
        title: "Account exists but not verified",
        description: "Please check your email and verify your account before signing in.",
      });
      setIsLoading(false);
      return;
    } else {
      toast({
        variant: "destructive",
        title: "Account may already exist", 
        description: "If you already have an account, please try signing in instead.",
      });
      setIsLoading(false);
      return;
    }

    const redirectUrl = `${window.location.origin}/auth`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            role: role,
            specialization: specialization,
            license_number: licenseNumber,
            lab_name: role === "lab_technician" ? specialization : null,
            lab_technician_email: role === "doctor" ? labTechnicianEmail : null,
            hospital_name: hospitalName,
            mobile_number: mobileNumber,
          }
        }
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Error signing up",
        description: error.message,
      });
    } else {
      setPendingEmail(email);
      setAwaitingEmailConfirm(true);
      toast({
        title: "Confirm your email",
        description: "We sent a confirmation link to your inbox. Check spam too.",
      });
    }

    setIsLoading(false);
  };

  const handleInitialSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSignUp();
  };

  // Show password reset component if it's a recovery link
  if (isPasswordReset) {
    return <PasswordReset />;
  }

  if (awaitingEmailConfirm) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-4">
              <Stethoscope className="h-8 w-8 text-blue-600 mr-2" />
              <CardTitle className="text-2xl font-bold">Confirm your email</CardTitle>
            </div>
            <CardDescription>
              We sent a confirmation link to {pendingEmail || email}. Click the link to activate your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" onClick={handleResendConfirmation} disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Resend confirmation email'}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setAwaitingEmailConfirm(false)}>
              Back to Sign In
            </Button>
            <p className="text-xs text-muted-foreground text-center">Tip: Check your Spam/Promotions folder.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <Stethoscope className="h-8 w-8 text-blue-600 mr-2" />
            <CardTitle className="text-2xl font-bold">AIMMED</CardTitle>
          </div>
          <CardDescription>
            Sign in to your medical practice management system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="doctor@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="text-center">
                  <Button 
                    type="button"
                    variant="link" 
                    className="text-sm text-blue-600"
                    onClick={handleForgotPassword}
                  >
                    Forgot Password?
                  </Button>
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    Two-factor authentication supported
                  </p>
                </div>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={handleInitialSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Dr. John Smith"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hospitalName">Hospital/Clinic Name</Label>
                  <Input
                    id="hospitalName"
                    type="text"
                    placeholder="City General Hospital"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="doctor">Doctor</SelectItem>
                      <SelectItem value="nurse">Nurse</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="receptionist">Receptionist</SelectItem>
                      <SelectItem value="lab_technician">Lab Technician</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {role === "doctor" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="specialization">Specialization</Label>
                      <Input
                        id="specialization"
                        type="text"
                        placeholder="Cardiology"
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="licenseNumber">License Number</Label>
                      <Input
                        id="licenseNumber"
                        type="text"
                        placeholder="MD123456"
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="labTechnicianEmail">Lab Technician Email (Optional)</Label>
                      <Input
                        id="labTechnicianEmail"
                        type="email"
                        placeholder="lab.tech@example.com"
                        value={labTechnicianEmail}
                        onChange={(e) => setLabTechnicianEmail(e.target.value)}
                      />
                    </div>
                  </>
                )}
                {role === "lab_technician" && (
                  <div className="space-y-2">
                    <Label htmlFor="labName">Lab Name</Label>
                    <Select value={specialization} onValueChange={setSpecialization}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select lab" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Central Lab">Central Lab</SelectItem>
                        <SelectItem value="Pathology Lab">Pathology Lab</SelectItem>
                        <SelectItem value="Microbiology Lab">Microbiology Lab</SelectItem>
                        <SelectItem value="Biochemistry Lab">Biochemistry Lab</SelectItem>
                        <SelectItem value="Hematology Lab">Hematology Lab</SelectItem>
                        <SelectItem value="Radiology Lab">Radiology Lab</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="mobileNumber">Mobile Number</Label>
                  <Input
                    id="mobileNumber"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emailSignup">Email</Label>
                  <Input
                    id="emailSignup"
                    type="email"
                    placeholder="doctor@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passwordSignup">Password</Label>
                  <Input
                    id="passwordSignup"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign Up
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;