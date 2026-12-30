import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui";
import { CheckCircle, Mail, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function RegistrationSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <Card>
          <CardBody className="p-8 text-center">
            <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-[#007E21]/10 flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-[#007E21]" />
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">Registration Successful!</h1>
            <p className="text-gray-600 mb-6">
              Your account has been created. Please check your email to verify your account before you can start using the platform.
            </p>

            <div className="p-4 bg-gray-50 rounded-lg mb-6">
              <div className="flex items-center justify-center gap-3 text-gray-600">
                <Mail className="h-5 w-5" />
                <span className="text-sm">Verification email sent to your inbox</span>
              </div>
            </div>

            <div className="space-y-3">
              <Link href="/login">
                <Button variant="primary" size="lg" className="w-full">
                  Go to Login
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/">
                <Button variant="secondary" size="lg" className="w-full">
                  Return to Homepage
                </Button>
              </Link>
            </div>

            <p className="mt-6 text-sm text-gray-500">
              Didn&apos;t receive the email? Check your spam folder or{" "}
              <Link href="/login" className="text-[#1EA0EB] hover:underline">
                request a new verification email
              </Link>
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
