export class ForgotPasswordModel{
    EmailId:string
}
export class OTPCheckModel{
    OTP:Number;
}

export class ResetPasswordModel{
    EmailId:string;
    Password:string;
    ConfrimPassword:string;
}