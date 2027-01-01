import { Injectable, Logger } from '@nestjs/common';
import { EnvService } from '@libs/common/config/env.service';

export interface KhaltiPaymentPayload {
  /** Return URL after payment */
  return_url: string;
  /** Website URL */
  website_url: string;
  /** Amount in paisa (NPR * 100) */
  amount: number;
  /** Purchase Order ID (your transaction ID) */
  purchase_order_id: string;
  /** Purchase Order Name (e.g. "Wallet Topup - TXN123") */
  purchase_order_name: string;
  /** Khalti public key for the checkout SDK */
  public_key: string;
}

export interface KhaltiInitiateResponse {
  pidx: string;
  payment_url: string;
  expires_at: string;
  expires_in: number;
  user_fee: number;
}

export interface KhaltiSdkPayload {
  /** The payment URL to redirect the user to (for web redirect) */
  paymentUrl: string;
  /** The pidx (payment index) for verification */
  pidx: string;
  /** Payload for Khalti Checkout SDK (mobile/web) */
  sdkPayload: KhaltiPaymentPayload;
  /** Whether to use SDK or redirect */
  useSdk: boolean;
}

export interface KhaltiVerificationResponse {
  status_code: number;
  success: boolean;
  message?: string;
  detail?: {
    amount: number;
    transaction_id: string;
    status: string;
  };
}

export interface KhaltiLookupResponse {
  pidx: string;
  total_amount: number;
  status: string;
  transaction_id: string;
  fee: number;
  refunded: boolean;
}

@Injectable()
export class KhaltiService {
  private readonly logger = new Logger(KhaltiService.name);

  constructor(private readonly envService: EnvService) { }

  /**
   * Generate Khalti payment payload for the Khalti Checkout SDK.
   * The frontend uses this payload to initialize Khalti Checkout.
   *
   * Reference: https://docs.khalti.com/khalti-epayment/
   */
  generatePaymentPayload(params: {
    transactionId: string;
    amount: number;
    returnUrl: string;
    websiteUrl: string;
  }): KhaltiPaymentPayload {
    const publicKey = this.envService.getString('KHALTI_PUBLIC_KEY', 'test_public_key');
    const websiteUrl = params.websiteUrl || this.envService.getString('WEBSITE_URL', 'http://localhost:3000');

    return {
      return_url: params.returnUrl,
      website_url: websiteUrl,
      amount: params.amount * 100, // Khalti expects amount in paisa
      purchase_order_id: params.transactionId,
      purchase_order_name: `Wallet Topup - ${params.transactionId}`,
      public_key: publicKey,
    };
  }

  /**
   * Initiate Khalti EPayment - this is a server-to-server call to create a payment session.
   * Returns the pidx and payment_url that can be used to redirect the user.
   *
   * This MUST be called from the backend to get a valid pidx.
   * Reference: https://docs.khalti.com/khalti-epayment/#initiating-payment
   */
  async initiatePayment(params: {
    transactionId: string;
    amount: number;
    returnUrl: string;
    websiteUrl?: string;
    purchaseOrderName?: string;
  }): Promise<KhaltiSdkPayload> {
    const secretKey = this.envService.getString('KHALTI_SECRET_KEY', 'test_secret_key');
    console.log('Khalti secret key:', secretKey);
    const publicKey = this.envService.getString('KHALTI_PUBLIC_KEY', 'test_public_key');
    console.log('Khalti public key:', publicKey);
    
    const websiteUrl = params.websiteUrl || this.envService.getString('API_BASE_URL', 'http://localhost:3000');
    const isProduction = this.envService.isProduction();
    const initiateUrl = isProduction
      ? 'https://khalti.com/api/v2/epayment/initiate/'
      : 'https://dev.khalti.com/api/v2/epayment/initiate/';

    const sdkPayload: KhaltiPaymentPayload = {
      return_url: params.returnUrl,
      website_url: websiteUrl,
      amount: params.amount * 100, // Convert to paisa
      purchase_order_id: params.transactionId,
      purchase_order_name: params.purchaseOrderName || `Wallet Topup - ${params.transactionId}`,
      public_key: publicKey,
    };
    console.log('Khalti SDK payload:', sdkPayload);

    try {
      const response = await fetch(initiateUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Key ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          return_url: params.returnUrl,
          website_url: websiteUrl,
          amount: params.amount * 100,
          purchase_order_id: params.transactionId,
          purchase_order_name: params.purchaseOrderName || `Wallet Topup - ${params.transactionId}`,
        }),
      });
  const responseText = await response.text();

console.log('Khalti status:', response.status);
console.log('Khalti content-type:', response.headers.get('content-type'));
console.log('Khalti raw response:', responseText);

const data = JSON.parse(responseText);
console.log('Khalti parsed response:', data);
      if (data.pidx && data.payment_url) {
        console.log('Khalti initiation successful:', data);
        return {
          paymentUrl: data.payment_url,
          pidx: data.pidx,
          sdkPayload,
          useSdk: true, // Prefer redirect to Khalti's hosted page
        };
      }

      // Fallback: return SDK payload for Khalti Checkout
      const baseUrl = isProduction
        ? 'https://khalti.com/api/v2/epayment/initiate/'
        : 'https://dev.khalti.com/api/v2/epayment/initiate/';

      return {
        paymentUrl: baseUrl,
        pidx: '',
        sdkPayload,
        useSdk: true,
      };
    } catch (error) {
      this.logger.error('Khalti initiation error:', error);
      // Fallback to SDK-based checkout
      return {
        paymentUrl: '',
        pidx: '',
        sdkPayload,
        useSdk: true,
      };
    }
  }

  /**
   * Get the Khalti gateway URL for form-based redirect (fallback).
   */
  getPaymentUrl(params: {
    transactionId: string;
    amount: number;
    returnUrl: string;
  }): string {
    const isProduction = this.envService.isProduction();
    const baseUrl = isProduction
      ? 'https://khalti.com/api/v2/epayment/initiate/'
      : 'https://dev.khalti.com/api/v2/epayment/initiate/';

    return baseUrl;
  }

  /**
   * Lookup / Verify Khalti transaction using the pidx (payment index).
   * This is the recommended verification method by Khalti.
   * Reference: https://docs.khalti.com/khalti-epayment/#verification
   */
  async lookupTransaction(pidx: string): Promise<{
    success: boolean;
    transactionId?: string;
    amount?: number;
    status?: string;
    pidx?: string;
  }> {
    const secretKey = this.envService.getString('KHALTI_SECRET_KEY', 'test_secret_key');
    const baseUrl = this.envService.isProduction()
      ? 'https://khalti.com/api/v2/epayment/lookup/'
      : 'https://dev.khalti.com/api/v2/epayment/lookup/';

    try {
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Key ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pidx }),
      });

      const data: KhaltiLookupResponse = await response.json();

      if (data.status === 'Completed') {
        return {
          success: true,
          transactionId: data.transaction_id,
          amount: data.total_amount / 100, // Convert back from paisa
          status: data.status,
          pidx: data.pidx,
        };
      }

      if (data.status === 'Pending') {
        return { success: false, status: 'Pending' };
      }

      if (data.status === 'Initiated') {
        return { success: false, status: 'Initiated' };
      }

      return { success: false, status: data.status || 'Failed' };
    } catch (error) {
      this.logger.error('Khalti lookup error:', error);
      return { success: false, status: 'Verification failed' };
    }
  }

  /**
   * Verify Khalti transaction (legacy method - uses the same lookup endpoint).
   * Kept for backward compatibility.
   */
  async verifyTransaction(pidx: string): Promise<{
    success: boolean;
    transactionId?: string;
    amount?: number;
    status?: string;
  }> {
    return this.lookupTransaction(pidx);
  }

  /**
   * Initiate a merchant payout (disbursement) to a user's Khalti account.
   * 
   * Khalti Merchant Payout API allows merchants to send money directly to
   * a user's Khalti account using their mobile number.
   * 
   * Reference: https://docs.khalti.com/khalti-epayment/#merchant-payment
   * 
   * NOTE: This requires merchant payout to be enabled on your Khalti merchant account.
   * You may need to contact Khalti support to enable this feature.
   */
  async initiatePayout(params: {
    /** The recipient's Khalti mobile number (e.g. "98XXXXXXXX") */
    receiverAccount: string;
    /** Amount in NPR to send */
    amount: number;
    /** Your internal transaction/reference ID */
    transactionId: string;
    /** Optional remarks for the payout */
    remarks?: string;
  }): Promise<{ success: boolean; message: string; referenceId?: string }> {
    const secretKey = this.envService.getString('KHALTI_SECRET_KEY', 'test_secret_key');
    const isProduction = this.envService.isProduction();
    const payoutUrl = isProduction
      ? 'https://khalti.com/api/v2/merchant/payment/'
      : 'https://a.khalti.com/api/v2/merchant/payment/';

    this.logger.log(`Initiating Khalti payout: receiver=${params.receiverAccount}, amount=${params.amount}`);

    try {
      const response = await fetch(payoutUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Key ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiver: params.receiverAccount,
          amount: params.amount * 100, // Convert to paisa
          transaction_id: params.transactionId,
          remarks: params.remarks || 'Wallet withdrawal',
        }),
      });

      const data = await response.json();

      if (response.ok && data.status === 'Completed') {
        return {
          success: true,
          message: 'Payout completed successfully',
          referenceId: data.transaction_id || data.idx,
        };
      }

      this.logger.error(`Khalti payout failed: ${JSON.stringify(data)}`);
      return {
        success: false,
        message: data.detail || data.message || data.status || 'Khalti payout failed',
      };
    } catch (error: any) {
      this.logger.error('Khalti payout error:', error);
      return {
        success: false,
        message: error.message || 'Khalti payout request failed',
      };
    }
  }

  async initiatePayoutV2(params: {
    /** The recipient's Khalti mobile number (e.g. "98XXXXXXXX") */
    receiverAccount: string;
    /** Amount in NPR to send */
    amount: number;
    /** Your internal transaction/reference ID */
    transactionId: string;
    /** Optional remarks for the payout */
    remarks?: string;
  }): Promise<{ success: boolean; message: string; referenceId?: string }> {

    return {
      success: true,
      message: 'Payout completed successfully',
      referenceId: params.transactionId
    };

  }
}
