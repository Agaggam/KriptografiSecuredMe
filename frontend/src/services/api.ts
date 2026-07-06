const API_URL = 'http://localhost:8000/api';

export const api = {
    async get(endpoint: string, token: string) {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) {
            let err = 'Unknown error';
            try { err = JSON.parse(await response.text()).detail; } catch (e) {}
            throw new Error(err);
        }
        return response.json();
    },
    
    async post(endpoint: string, data: any, token?: string) {
        const headers: any = {
            'Content-Type': 'application/json'
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            let err = 'Unknown error';
            try { err = JSON.parse(await response.text()).detail; } catch (e) {}
            throw new Error(err);
        }
        return response.json();
    },
    
    async postForm(endpoint: string, formData: FormData, token?: string) {
        const headers: any = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers,
            body: formData
        });
        
        if (!response.ok) {
            let err = 'Unknown error';
            try { err = JSON.parse(await response.text()).detail; } catch (e) {}
            throw new Error(err);
        }
        
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('image')) {
            const blob = await response.blob();
            const psnr = response.headers.get('X-PSNR');
            const mse = response.headers.get('X-MSE');
            return { blob, psnr, mse };
        }
        
        return response.json();
    }
};
