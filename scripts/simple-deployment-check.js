#!/usr/bin/env node

/**
 * シンプルなデプロイメントチェックスクリプト
 * 基本的な検証のみを実行
 */

const fs = require('fs');
const path = require('path');

class SimpleDeploymentChecker {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      errors: []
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

  async runTest(name, testFn) {
    try {
      this.log(`テスト開始: ${name}`);
      await testFn();
      this.results.passed++;
      this.log(`テスト成功: ${name}`, 'success');
    } catch (error) {
      this.results.failed++;
      this.results.errors.push({ test: name, error: error.message });
      this.log(`テスト失敗: ${name} - ${error.message}`, 'error');
    }
  }

  // 設定ファイル検証
  async testConfigFiles() {
    const requiredFiles = [
      'package.json',
      'next.config.ts',
      'tsconfig.json',
      'tailwind.config.ts',
      '.env.production',
      'vercel.json',
      'Dockerfile',
      'DEPLOYMENT.md'
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(process.cwd(), file);
      if (!fs.existsSync(filePath)) {
        throw new Error(`必須設定ファイルが見つかりません: ${file}`);
      }
    }

    // package.jsonの検証
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    const requiredScripts = [
      'build',
      'start',
      'build:static',
      'build:standalone',
      'deploy:static',
      'test:deployment',
      'health-check'
    ];

    for (const script of requiredScripts) {
      if (!packageJson.scripts[script]) {
        throw new Error(`package.jsonに必須スクリプトが定義されていません: ${script}`);
      }
    }
  }

  // 環境設定ファイル検証
  async testEnvironmentFiles() {
    const envFiles = ['.env.production', '.env.local.example'];
    
    for (const envFile of envFiles) {
      const filePath = path.join(process.cwd(), envFile);
      if (!fs.existsSync(filePath)) {
        throw new Error(`環境設定ファイルが見つかりません: ${envFile}`);
      }
      
      const content = fs.readFileSync(filePath, 'utf8');
      if (!content.includes('NODE_ENV')) {
        throw new Error(`${envFile}にNODE_ENVが設定されていません`);
      }
    }
  }

  // CI/CD設定検証
  async testCICDFiles() {
    const cicdFiles = [
      '.github/workflows/test.yml',
      '.github/workflows/deploy.yml'
    ];
    
    for (const file of cicdFiles) {
      const filePath = path.join(process.cwd(), file);
      if (!fs.existsSync(filePath)) {
        throw new Error(`CI/CD設定ファイルが見つかりません: ${file}`);
      }
    }
  }

  // Docker設定検証
  async testDockerFiles() {
    const dockerFiles = [
      'Dockerfile',
      'Dockerfile.dev',
      'docker-compose.yml',
      '.dockerignore'
    ];
    
    for (const file of dockerFiles) {
      const filePath = path.join(process.cwd(), file);
      if (!fs.existsSync(filePath) && file !== '.dockerignore') {
        throw new Error(`Docker設定ファイルが見つかりません: ${file}`);
      }
    }
  }

  // スクリプトファイル検証
  async testScriptFiles() {
    const scriptFiles = [
      'scripts/deployment-test.js',
      'scripts/health-check.js',
      'scripts/simple-deployment-check.js'
    ];
    
    for (const file of scriptFiles) {
      const filePath = path.join(process.cwd(), file);
      if (!fs.existsSync(filePath)) {
        throw new Error(`スクリプトファイルが見つかりません: ${file}`);
      }
    }
  }

  // APIエンドポイント検証
  async testAPIEndpoints() {
    const apiFiles = [
      'app/api/health/route.ts'
    ];
    
    for (const file of apiFiles) {
      const filePath = path.join(process.cwd(), file);
      if (!fs.existsSync(filePath)) {
        throw new Error(`APIエンドポイントファイルが見つかりません: ${file}`);
      }
    }
  }

  // ドキュメント検証
  async testDocumentation() {
    const docFiles = [
      'README.md',
      'DEPLOYMENT.md'
    ];
    
    for (const file of docFiles) {
      const filePath = path.join(process.cwd(), file);
      if (!fs.existsSync(filePath)) {
        throw new Error(`ドキュメントファイルが見つかりません: ${file}`);
      }
      
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.length < 100) {
        throw new Error(`${file}の内容が不十分です`);
      }
    }
  }

  // メイン実行関数
  async run() {
    this.log('🚀 シンプルデプロイメントチェック開始');
    
    const tests = [
      ['設定ファイル検証', () => this.testConfigFiles()],
      ['環境設定ファイル検証', () => this.testEnvironmentFiles()],
      ['CI/CD設定検証', () => this.testCICDFiles()],
      ['Docker設定検証', () => this.testDockerFiles()],
      ['スクリプトファイル検証', () => this.testScriptFiles()],
      ['APIエンドポイント検証', () => this.testAPIEndpoints()],
      ['ドキュメント検証', () => this.testDocumentation()]
    ];

    for (const [name, testFn] of tests) {
      await this.runTest(name, testFn);
    }

    // 結果サマリー
    this.log('\n📊 テスト結果サマリー');
    this.log(`成功: ${this.results.passed}`);
    this.log(`失敗: ${this.results.failed}`);
    
    if (this.results.failed > 0) {
      this.log('\n❌ 失敗したテスト:', 'error');
      this.results.errors.forEach(({ test, error }) => {
        this.log(`  - ${test}: ${error}`, 'error');
      });
      
      process.exit(1);
    } else {
      this.log('\n🎉 すべてのデプロイメント設定が完了しています！', 'success');
    }
  }
}

// スクリプト実行
if (require.main === module) {
  const checker = new SimpleDeploymentChecker();
  checker.run().catch(error => {
    console.error('❌ デプロイメントチェックでエラーが発生しました:', error);
    process.exit(1);
  });
}

module.exports = SimpleDeploymentChecker;