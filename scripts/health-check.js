#!/usr/bin/env node

/**
 * ヘルスチェックスクリプト
 * デプロイ後のアプリケーション状態を確認
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

class HealthChecker {
  constructor(url, options = {}) {
    this.url = url;
    this.options = {
      timeout: options.timeout || 10000,
      retries: options.retries || 3,
      retryDelay: options.retryDelay || 2000,
      expectedStatus: options.expectedStatus || 200,
      ...options
    };
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = {
      info: '📋',
      success: '✅',
      error: '❌',
      warning: '⚠️'
    }[type];
    
    console.log(`${prefix} [${timestamp}] ${message}`);
  }

  async makeRequest(url) {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);
      const client = parsedUrl.protocol === 'https:' ? https : http;
      
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'GET',
        timeout: this.options.timeout,
        headers: {
          'User-Agent': 'HealthChecker/1.0'
        }
      };

      const req = client.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
            responseTime: Date.now() - startTime
          });
        });
      });

      const startTime = Date.now();
      
      req.on('error', (error) => {
        reject(new Error(`リクエストエラー: ${error.message}`));
      });
      
      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`タイムアウト: ${this.options.timeout}ms`));
      });
      
      req.end();
    });
  }

  async checkEndpoint(endpoint, expectedStatus = this.options.expectedStatus) {
    const url = `${this.url}${endpoint}`;
    
    for (let attempt = 1; attempt <= this.options.retries; attempt++) {
      try {
        this.log(`エンドポイントチェック: ${url} (試行 ${attempt}/${this.options.retries})`);
        
        const response = await this.makeRequest(url);
        
        if (response.statusCode === expectedStatus) {
          this.log(`✅ ${endpoint}: OK (${response.statusCode}, ${response.responseTime}ms)`, 'success');
          return response;
        } else {
          throw new Error(`予期しないステータスコード: ${response.statusCode} (期待値: ${expectedStatus})`);
        }
      } catch (error) {
        this.log(`❌ ${endpoint}: ${error.message}`, 'error');
        
        if (attempt < this.options.retries) {
          this.log(`${this.options.retryDelay}ms後にリトライします...`, 'warning');
          await new Promise(resolve => setTimeout(resolve, this.options.retryDelay));
        } else {
          throw error;
        }
      }
    }
  }

  async checkBasicFunctionality() {
    const checks = [
      { endpoint: '/', description: 'メインページ' },
      { endpoint: '/favicon.ico', description: 'ファビコン', expectedStatus: 200 }
    ];

    for (const check of checks) {
      await this.checkEndpoint(
        check.endpoint, 
        check.expectedStatus || this.options.expectedStatus
      );
    }
  }

  async checkPerformance() {
    this.log('パフォーマンスチェック開始');
    
    const startTime = Date.now();
    const response = await this.makeRequest(this.url);
    const responseTime = Date.now() - startTime;
    
    this.log(`レスポンス時間: ${responseTime}ms`);
    
    if (responseTime > 3000) {
      this.log('レスポンス時間が遅すぎます (>3秒)', 'warning');
    } else if (responseTime > 1000) {
      this.log('レスポンス時間が少し遅いです (>1秒)', 'warning');
    } else {
      this.log('レスポンス時間は良好です', 'success');
    }
    
    return responseTime;
  }

  async checkSecurityHeaders() {
    this.log('セキュリティヘッダーチェック');
    
    const response = await this.makeRequest(this.url);
    const headers = response.headers;
    
    const securityHeaders = {
      'x-frame-options': 'X-Frame-Options',
      'x-content-type-options': 'X-Content-Type-Options',
      'referrer-policy': 'Referrer-Policy'
    };
    
    for (const [headerKey, headerName] of Object.entries(securityHeaders)) {
      if (headers[headerKey]) {
        this.log(`✅ ${headerName}: ${headers[headerKey]}`, 'success');
      } else {
        this.log(`⚠️ ${headerName}ヘッダーが設定されていません`, 'warning');
      }
    }
  }

  async run() {
    try {
      this.log(`🏥 ヘルスチェック開始: ${this.url}`);
      
      await this.checkBasicFunctionality();
      await this.checkPerformance();
      await this.checkSecurityHeaders();
      
      this.log('🎉 すべてのヘルスチェックが成功しました！', 'success');
      return true;
    } catch (error) {
      this.log(`❌ ヘルスチェック失敗: ${error.message}`, 'error');
      return false;
    }
  }
}

// コマンドライン実行
if (require.main === module) {
  const url = process.argv[2] || 'http://localhost:3000';
  const options = {
    timeout: parseInt(process.env.HEALTH_CHECK_TIMEOUT) || 10000,
    retries: parseInt(process.env.HEALTH_CHECK_RETRIES) || 3,
    retryDelay: parseInt(process.env.HEALTH_CHECK_RETRY_DELAY) || 2000
  };
  
  const checker = new HealthChecker(url, options);
  
  checker.run().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('❌ ヘルスチェックでエラーが発生しました:', error);
    process.exit(1);
  });
}

module.exports = HealthChecker;