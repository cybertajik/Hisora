import { Customer, Product, Invoice, CompanySettings } from '../types';

const API_BASE = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.error || `Serverfehler (${res.status})`);
  }
  return json.data !== undefined ? json.data : (json as T);
}

export const api = {
  // Settings
  async getSettings(): Promise<CompanySettings> {
    const res = await fetch(`${API_BASE}/settings`);
    return handleResponse<CompanySettings>(res);
  },

  async updateSettings(settings: Partial<CompanySettings>): Promise<CompanySettings> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    return handleResponse<CompanySettings>(res);
  },

  async uploadLogo(imageBase64: string, filename?: string): Promise<{ data: CompanySettings; logoUrl: string }> {
    const res = await fetch(`${API_BASE}/settings/logo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, filename }),
    });
    const json = await res.json();
    if (!res.ok || json.success === false) {
      throw new Error(json.error || 'Fehler beim Hochladen des Logos');
    }
    return json;
  },

  // Customers
  async getCustomers(params?: { search?: string; archived?: boolean }): Promise<Customer[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.archived !== undefined) query.set('archived', String(params.archived));

    const res = await fetch(`${API_BASE}/customers?${query.toString()}`);
    return handleResponse<Customer[]>(res);
  },

  async getCustomer(id: string): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customers/${id}`);
    return handleResponse<Customer>(res);
  },

  async getNextCustomerNumber(): Promise<string> {
    const res = await fetch(`${API_BASE}/customers/next-number`);
    const json = await res.json();
    return json.nextNumber;
  },

  async createCustomer(data: Partial<Customer>): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Customer>(res);
  },

  async updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Customer>(res);
  },

  async deleteCustomer(id: string): Promise<{ success: boolean; message?: string }> {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ success: boolean; message?: string }>(res);
  },

  // Products
  async getProducts(search?: string): Promise<Product[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await fetch(`${API_BASE}/products${query}`);
    return handleResponse<Product[]>(res);
  },

  async createProduct(data: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Product>(res);
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Product>(res);
  },

  async deleteProduct(id: string): Promise<{ success: boolean; message?: string }> {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ success: boolean; message?: string }>(res);
  },

  // Invoices
  async getInvoices(params?: {
    status?: string;
    search?: string;
    customerId?: string;
    fromDate?: string;
    toDate?: string;
  }): Promise<Invoice[]> {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    if (params?.customerId) query.set('customerId', params.customerId);
    if (params?.fromDate) query.set('fromDate', params.fromDate);
    if (params?.toDate) query.set('toDate', params.toDate);

    const res = await fetch(`${API_BASE}/invoices?${query.toString()}`);
    return handleResponse<Invoice[]>(res);
  },

  async getInvoice(id: string): Promise<Invoice> {
    const res = await fetch(`${API_BASE}/invoices/${id}`);
    return handleResponse<Invoice>(res);
  },

  async getNextInvoiceNumber(date?: string): Promise<{ invoiceNumber: string }> {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    const res = await fetch(`${API_BASE}/invoices/next-number${query}`);
    return res.json();
  },

  async createInvoice(data: any): Promise<Invoice> {
    const res = await fetch(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Invoice>(res);
  },

  async updateInvoice(id: string, data: any): Promise<Invoice> {
    const res = await fetch(`${API_BASE}/invoices/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Invoice>(res);
  },

  async updateInvoiceStatus(id: string, status: string): Promise<Invoice> {
    const res = await fetch(`${API_BASE}/invoices/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return handleResponse<Invoice>(res);
  },

  async recordPayment(id: string, paymentData: { amount?: number; paymentMethod?: string; reference?: string; notes?: string }): Promise<any> {
    const res = await fetch(`${API_BASE}/invoices/${id}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData),
    });
    return handleResponse<any>(res);
  },

  async deleteInvoice(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/invoices/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // PDF Download (PDFKit)
  getPdfUrl(invoiceId: string): string {
    return `${API_BASE}/pdf/invoices/${invoiceId}`;
  },

  // DATEV / Agenda / CSV Export URL
  getDatevExportUrl(params?: {
    fromDate?: string;
    toDate?: string;
    status?: string;
    customerId?: string;
    format?: 'datev' | 'agenda' | 'csv';
  }): string {
    const query = new URLSearchParams();
    if (params?.fromDate) query.set('fromDate', params.fromDate);
    if (params?.toDate) query.set('toDate', params.toDate);
    if (params?.status) query.set('status', params.status);
    if (params?.customerId) query.set('customerId', params.customerId);
    if (params?.format) query.set('format', params.format);
    return `${API_BASE}/export/datev?${query.toString()}`;
  },

  // Backup
  async exportBackup(): Promise<Blob> {
    const res = await fetch(`${API_BASE}/backup/export`);
    if (!res.ok) throw new Error('Export fehlgeschlagen');
    return res.blob();
  },

  async importBackup(backupJson: any): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/backup/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(backupJson),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },
};
