#!/usr/bin/env node

/**
 * デプロイメントテストスクリプト
 * 本番環境へのデプロイ前に実行する包括的なテスト
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class DeploymentTester {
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

  execCommand(command, options = {}) {
    try {
      return execSync(command, { 
        encoding: 'utf8', 
        stdio: options.silent ? 'pipe' : 'inherit',
        ...options 
      });
    } catch (error) {
      throw new Error(`コマンド実行失敗: ${command}\n${error.message}`);
    }
  }

  // 環境変数チェック
  async testEnvironmentVariables() {
    const requiredEnvVars = [
      'NODE_ENV',
      'NEXT_PUBLIC_APP_NAME',
      'NEXT_PUBLIC_APP_VERSION'
    ];

    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        throw new Error(`必須環境変数が設定されていません: ${envVar}`);
      }
    }
  }

  // 依存関係チェック
  async testDependencies() {
    this.execCommand('npm audit --audit-level=high');
    this.execCommand('npm outdated --depth=0 || true', { silent: true });
  }

  // 型チェック
  async testTypeScript() {
    this.execCommand('npm run type-check');
  }

  // Lintチェック
  async testLinting() {
    this.execCommand('npm run lint');
  }

  // ユニットテスト
  async testUnit() {
    this.execCommand('npm run test:coverage');
    
    // カバレッジ閾値チェック
    const coveragePath = path.join(process.cwd(), 'coverage', 'coverage-summary.json');
    if (fs.existsSync(coveragePath)) {
      const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
      const totalCoverage = coverage.total.lines.pct;
      
      if (totalCoverage < 80) {
        throw new Error(`コードカバレッジが不十分です: ${totalCoverage}% (最低80%必要)`);
      }
    }
  }

  // 統合テスト
  async testIntegration() {
    this.execCommand('npm run test:integration');
  }

  // E2Eテスト
  async testE2E() {
    this.execCommand('npx playwright install --with-deps');
    this.execCommand('npm run test:e2e');
  }

  // ビルドテスト
  async testBuild() {
    // 静的ビルド
    this.execCommand('npm run build:static');
    
    // ビルド成果物の確認
    const outDir = path.join(process.cwd(), 'out');
    if (!fs.existsSync(outDir)) {
      throw new Error('静的ビルドの出力ディレクトリが見つかりません');
    }

    const indexPath = path.join(outDir, 'index.html');
    if (!fs.existsSync(indexPath)) {
      throw new Error('index.htmlが生成されていません');
    }

    // スタンドアロンビルド
    this.execCommand('npm run build:standalone');
    
    const standalonePath = path.join(process.cwd(), '.next', 'standalone');
    if (!fs.existsSync(standalonePath)) {
      throw new Error('スタンドアロンビルドが生成されていません');
    }
  }

  // バンドルサイズチェック
  async testBundleSize() {
    this.execCommand('npm run build:analyze');
    
    // バンドルサイズの警告閾値（例: 1MB）
    const nextDir = path.join(process.cwd(), '.next');
    const staticDir = path.join(nextDir, 'static');
    
    if (fs.existsSync(staticDir)) {
      const getDirectorySize = (dirPath) => {
        let totalSize = 0;
        const files = fs.readdirSync(dirPath);
        
        for (const file of files) {
          const filePath = path.join(dirPath, file);
          const stats = fs.statSync(filePath);
          
          if (stats.isDirectory()) {
            totalSize += getDirectorySize(filePath);
          } else {
            totalSize += stats.size;
          }
        }
        
        return totalSize;
      };
      
      const bundleSize = getDirectorySize(staticDir);
      const bundleSizeMB = bundleSize / (1024 * 1024);
      
      this.log(`バンドルサイズ: ${bundleSizeMB.toFixed(2)}MB`);
      
      if (bundleSizeMB > 5) {
        this.log(`バンドルサイズが大きすぎます: ${bundleSizeMB.toFixed(2)}MB`, 'warning');
      }
    }
  }

  // セキュリティチェック
  async testSecurity() {
    // npm audit
    this.execCommand('npm audit --audit-level=moderate');
    
    // 設定ファイルのセキュリティチェック
    const nextConfig = path.join(process.cwd(), 'next.config.ts');
    if (fs.existsSync(nextConfig)) {
      const config = fs.readFileSync(nextConfig, 'utf8');
      
      // セキュリティヘッダーの確認
      if (!config.includes('X-Frame-Options')) {
        this.log('X-Frame-Optionsヘッダーが設定されていません', 'warning');
      }
      
      if (!config.includes('X-Content-Type-Options')) {
        this.log('X-Content-Type-Optionsヘッダーが設定されていません', 'warning');
      }
    }
  }

  // パフォーマンステスト
  async testPerformance() {
    this.execCommand('npm run test:performance');
  }

  // アクセシビリティテスト
  async testAccessibility() {
    this.execCommand('npm run test:accessibility');
  }

  // Docker ビルドテスト
  async testDockerBuild() {
    this.execCommand('docker build -t todo-app-test .');
    this.execCommand('docker rmi todo-app-test');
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
      'Dockerfile'
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(process.cwd(), file);
      if (!fs.existsSync(filePath)) {
        throw new Error(`必須設定ファイルが見つかりません: ${file}`);
      }
    }

    // package.jsonの検証
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    if (!packageJson.scripts.build) {
      throw new Error('package.jsonにbuildスクリプトが定義されていません');
    }
    
    if (!packageJson.scripts.start) {
      throw new Error('package.jsonにstartスクリプトが定義されていません');
    }
  }

  // メイン実行関数
  async run() {
    this.log('🚀 デプロイメントテスト開始');
    
    const tests = [
      ['環境変数チェック', () => this.testEnvironmentVariables()],
      ['設定ファイル検証', () => this.testConfigFiles()],
      ['依存関係チェック', () => this.testDependencies()],
      ['TypeScript型チェック', () => this.testTypeScript()],
      ['Lintチェック', () => this.testLinting()],
      ['ユニットテスト', () => this.testUnit()],
      ['統合テスト', () => this.testIntegration()],
      ['E2Eテスト', () => this.testE2E()],
      ['ビルドテスト', () => this.testBuild()],
      ['バンドルサイズチェック', () => this.testBundleSize()],
      ['セキュリティチェック', () => this.testSecurity()],
      ['パフォーマンステスト', () => this.testPerformance()],
      ['アクセシビリティテスト', () => this.testAccessibility()],
      ['Dockerビルドテスト', () => this.testDockerBuild()]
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
      this.log('\n🎉 すべてのテストが成功しました！デプロイ準備完了です。', 'success');
    }
  }
}

// スクリプト実行
if (require.main === module) {
  const tester = new DeploymentTester();
  tester.run().catch(error => {
    console.error('❌ デプロイメントテストでエラーが発生しました:', error);
    process.exit(1);
  });
}

module.exports = DeploymentTester;