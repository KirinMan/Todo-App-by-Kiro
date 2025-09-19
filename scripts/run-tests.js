#!/usr/bin/env node

/**
 * 包括的テスト実行スクリプト
 * 要件: 全般的な品質保証 - 統合テストと E2E テストの実装
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

const log = (message, color = colors.reset) => {
  console.log(`${color}${message}${colors.reset}`);
};

const runCommand = (command, description) => {
  log(`\n${colors.blue}${colors.bright}🔄 ${description}${colors.reset}`);
  log(`${colors.cyan}実行中: ${command}${colors.reset}`);
  
  try {
    const startTime = Date.now();
    execSync(command, { stdio: 'inherit' });
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    log(`${colors.green}✅ ${description} 完了 (${duration}秒)${colors.reset}`);
    return true;
  } catch (error) {
    log(`${colors.red}❌ ${description} 失敗${colors.reset}`);
    return false;
  }
};

const checkPrerequisites = () => {
  log(`${colors.bright}📋 前提条件をチェック中...${colors.reset}`);
  
  // Node.js バージョンチェック
  const nodeVersion = process.version;
  log(`Node.js バージョン: ${nodeVersion}`);
  
  // 必要なファイルの存在確認
  const requiredFiles = [
    'package.json',
    'jest.config.js',
    'playwright.config.ts',
    'tsconfig.json',
  ];
  
  for (const file of requiredFiles) {
    if (!fs.existsSync(file)) {
      log(`${colors.red}❌ 必要なファイルが見つかりません: ${file}${colors.reset}`);
      process.exit(1);
    }
  }
  
  log(`${colors.green}✅ 前提条件チェック完了${colors.reset}`);
};

const generateTestReport = (results) => {
  const reportPath = path.join(__dirname, '..', 'test-report.json');
  const report = {
    timestamp: new Date().toISOString(),
    results,
    summary: {
      total: results.length,
      passed: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
    },
  };
  
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  log(`${colors.cyan}📊 テストレポートを生成しました: ${reportPath}${colors.reset}`);
  
  return report;
};

const main = async () => {
  log(`${colors.bright}${colors.magenta}🧪 包括的テストスイート実行開始${colors.reset}`);
  log(`${colors.cyan}実行時刻: ${new Date().toLocaleString('ja-JP')}${colors.reset}`);
  
  checkPrerequisites();
  
  const testSuites = [
    {
      name: 'ユニットテスト',
      command: 'npm run test -- --passWithNoTests',
      description: 'コンポーネント、フック、ユーティリティのユニットテスト',
    },
    {
      name: '統合テスト',
      command: 'npm run test:integration -- --passWithNoTests',
      description: 'コンポーネント間の統合テスト',
    },
    {
      name: 'アクセシビリティテスト',
      command: 'npm run test:accessibility',
      description: 'アクセシビリティ自動テスト',
    },
    {
      name: 'パフォーマンステスト',
      command: 'npm run test:performance',
      description: 'パフォーマンス自動テスト',
    },
    {
      name: 'E2Eテスト',
      command: 'npm run test:e2e',
      description: '主要ユーザーフローのE2Eテスト',
    },
  ];
  
  const results = [];
  let overallSuccess = true;
  
  for (const suite of testSuites) {
    const success = runCommand(suite.command, suite.description);
    results.push({
      name: suite.name,
      command: suite.command,
      description: suite.description,
      success,
    });
    
    if (!success) {
      overallSuccess = false;
    }
  }
  
  // テストレポート生成
  const report = generateTestReport(results);
  
  // 結果サマリー
  log(`\n${colors.bright}📊 テスト結果サマリー${colors.reset}`);
  log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  
  results.forEach(result => {
    const status = result.success ? 
      `${colors.green}✅ 成功${colors.reset}` : 
      `${colors.red}❌ 失敗${colors.reset}`;
    log(`${result.name}: ${status}`);
  });
  
  log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  log(`合計: ${report.summary.total} | 成功: ${colors.green}${report.summary.passed}${colors.reset} | 失敗: ${colors.red}${report.summary.failed}${colors.reset}`);
  
  if (overallSuccess) {
    log(`\n${colors.green}${colors.bright}🎉 すべてのテストが成功しました！${colors.reset}`);
    process.exit(0);
  } else {
    log(`\n${colors.red}${colors.bright}💥 一部のテストが失敗しました${colors.reset}`);
    process.exit(1);
  }
};

// コマンドライン引数の処理
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  log(`${colors.bright}使用方法:${colors.reset}`);
  log('node scripts/run-tests.js [オプション]');
  log('');
  log(`${colors.bright}オプション:${colors.reset}`);
  log('  --help, -h    このヘルプを表示');
  log('  --unit        ユニットテストのみ実行');
  log('  --integration 統合テストのみ実行');
  log('  --e2e         E2Eテストのみ実行');
  log('  --accessibility アクセシビリティテストのみ実行');
  log('  --performance パフォーマンステストのみ実行');
  process.exit(0);
}

// 特定のテストスイートのみ実行
if (args.includes('--unit')) {
  runCommand('npm run test -- --passWithNoTests', 'ユニットテスト');
} else if (args.includes('--integration')) {
  runCommand('npm run test:integration -- --passWithNoTests', '統合テスト');
} else if (args.includes('--e2e')) {
  runCommand('npm run test:e2e', 'E2Eテスト');
} else if (args.includes('--accessibility')) {
  runCommand('npm run test:accessibility', 'アクセシビリティテスト');
} else if (args.includes('--performance')) {
  runCommand('npm run test:performance', 'パフォーマンステスト');
} else {
  // すべてのテストを実行
  main().catch(error => {
    log(`${colors.red}❌ テスト実行中にエラーが発生しました: ${error.message}${colors.reset}`);
    process.exit(1);
  });
}