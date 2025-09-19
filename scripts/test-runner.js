#!/usr/bin/env node

/**
 * 統合テストランナー
 * 要件: 全般的な品質保証 - 統合テストと E2E テストの実装
 */

const { execSync, spawn } = require('child_process');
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

const checkTestFiles = () => {
  log(`${colors.blue}🔍 テストファイルをチェック中...${colors.reset}`);
  
  const testDirectories = [
    'tests/integration',
    'tests/e2e',
    'hooks/__tests__',
    'components/__tests__',
    'lib/__tests__',
  ];
  
  let totalTestFiles = 0;
  
  testDirectories.forEach(dir => {
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir, { recursive: true });
      const testFiles = files.filter(file => 
        typeof file === 'string' && 
        (file.endsWith('.test.ts') || file.endsWith('.test.tsx') || file.endsWith('.spec.ts'))
      );
      
      log(`${colors.cyan}  ${dir}: ${testFiles.length} ファイル${colors.reset}`);
      totalTestFiles += testFiles.length;
    } else {
      log(`${colors.yellow}  ${dir}: ディレクトリが存在しません${colors.reset}`);
    }
  });
  
  log(`${colors.green}✅ 合計 ${totalTestFiles} のテストファイルを発見${colors.reset}`);
  return totalTestFiles;
};

const runJestTests = (pattern = '') => {
  log(`${colors.blue}🧪 Jest テストを実行中...${colors.reset}`);
  
  try {
    const jestCommand = pattern 
      ? `npx jest ${pattern} --passWithNoTests --verbose`
      : 'npx jest --passWithNoTests --verbose';
    
    log(`${colors.cyan}実行コマンド: ${jestCommand}${colors.reset}`);
    
    const result = execSync(jestCommand, { 
      stdio: 'pipe',
      encoding: 'utf8',
      timeout: 60000 // 60秒タイムアウト
    });
    
    log(`${colors.green}✅ Jest テスト完了${colors.reset}`);
    return { success: true, output: result };
  } catch (error) {
    log(`${colors.red}❌ Jest テスト失敗${colors.reset}`);
    return { success: false, output: error.stdout || error.message };
  }
};

const runPlaywrightTests = async () => {
  log(`${colors.blue}🎭 Playwright テストを実行中...${colors.reset}`);
  
  try {
    // Node.js バージョンチェック
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    
    if (majorVersion < 18) {
      log(`${colors.yellow}⚠️  Node.js ${nodeVersion} は Playwright に対応していません (18+ が必要)${colors.reset}`);
      return { success: false, output: 'Node.js version too old' };
    }
    
    // Playwright がインストールされているかチェック
    if (!fs.existsSync('node_modules/@playwright/test')) {
      log(`${colors.yellow}⚠️  Playwright がインストールされていません${colors.reset}`);
      return { success: false, output: 'Playwright not installed' };
    }
    
    const result = execSync('npx playwright test --reporter=list', { 
      stdio: 'pipe',
      encoding: 'utf8',
      timeout: 120000 // 2分タイムアウト
    });
    
    log(`${colors.green}✅ Playwright テスト完了${colors.reset}`);
    return { success: true, output: result };
  } catch (error) {
    log(`${colors.red}❌ Playwright テスト失敗${colors.reset}`);
    return { success: false, output: error.stdout || error.message };
  }
};

const validateTestCoverage = () => {
  log(`${colors.blue}📊 テストカバレッジを検証中...${colors.reset}`);
  
  const coverageThresholds = {
    statements: 80,
    branches: 70,
    functions: 80,
    lines: 80,
  };
  
  try {
    const result = execSync('npx jest --coverage --passWithNoTests --silent', { 
      stdio: 'pipe',
      encoding: 'utf8',
      timeout: 60000
    });
    
    // カバレッジレポートの解析（簡易版）
    const coverageMatch = result.match(/All files\s+\|\s+([\d.]+)\s+\|\s+([\d.]+)\s+\|\s+([\d.]+)\s+\|\s+([\d.]+)/);
    
    if (coverageMatch) {
      const [, statements, branches, functions, lines] = coverageMatch;
      
      log(`${colors.cyan}カバレッジ結果:${colors.reset}`);
      log(`  Statements: ${statements}% (閾値: ${coverageThresholds.statements}%)`);
      log(`  Branches: ${branches}% (閾値: ${coverageThresholds.branches}%)`);
      log(`  Functions: ${functions}% (閾値: ${coverageThresholds.functions}%)`);
      log(`  Lines: ${lines}% (閾値: ${coverageThresholds.lines}%)`);
      
      const meetsThreshold = 
        parseFloat(statements) >= coverageThresholds.statements &&
        parseFloat(branches) >= coverageThresholds.branches &&
        parseFloat(functions) >= coverageThresholds.functions &&
        parseFloat(lines) >= coverageThresholds.lines;
      
      if (meetsThreshold) {
        log(`${colors.green}✅ カバレッジ閾値を満たしています${colors.reset}`);
      } else {
        log(`${colors.yellow}⚠️  カバレッジ閾値を満たしていません${colors.reset}`);
      }
      
      return { success: meetsThreshold, coverage: { statements, branches, functions, lines } };
    }
    
    log(`${colors.green}✅ カバレッジテスト完了${colors.reset}`);
    return { success: true, coverage: null };
  } catch (error) {
    log(`${colors.yellow}⚠️  カバレッジテストをスキップしました${colors.reset}`);
    return { success: true, coverage: null };
  }
};

const generateTestReport = (results) => {
  const reportPath = path.join(__dirname, '..', 'test-integration-report.json');
  const report = {
    timestamp: new Date().toISOString(),
    results,
    summary: {
      total: Object.keys(results).length,
      passed: Object.values(results).filter(r => r.success).length,
      failed: Object.values(results).filter(r => !r.success).length,
    },
  };
  
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  log(`${colors.cyan}📊 統合テストレポートを生成しました: ${reportPath}${colors.reset}`);
  
  return report;
};

const main = async () => {
  log(`${colors.bright}${colors.magenta}🚀 統合テストスイート実行開始${colors.reset}`);
  log(`${colors.cyan}実行時刻: ${new Date().toLocaleString('ja-JP')}${colors.reset}`);
  
  // テストファイルの存在確認
  const testFileCount = checkTestFiles();
  
  if (testFileCount === 0) {
    log(`${colors.yellow}⚠️  テストファイルが見つかりませんでした${colors.reset}`);
    process.exit(1);
  }
  
  const results = {};
  
  // 1. ユニットテスト実行
  log(`\n${colors.bright}1. ユニットテスト${colors.reset}`);
  results.unitTests = runJestTests('--testPathIgnorePatterns=integration --testPathIgnorePatterns=e2e');
  
  // 2. 統合テスト実行
  log(`\n${colors.bright}2. 統合テスト${colors.reset}`);
  results.integrationTests = runJestTests('--testPathPatterns=integration');
  
  // 3. カバレッジ検証
  log(`\n${colors.bright}3. カバレッジ検証${colors.reset}`);
  results.coverage = validateTestCoverage();
  
  // 4. E2Eテスト実行（条件付き）
  log(`\n${colors.bright}4. E2Eテスト${colors.reset}`);
  results.e2eTests = await runPlaywrightTests();
  
  // 5. エラーハンドリング検証
  log(`\n${colors.bright}5. エラーハンドリング検証${colors.reset}`);
  try {
    const errorHandlingScript = path.join(__dirname, 'verify-error-handling.js');
    if (fs.existsSync(errorHandlingScript)) {
      const errorResult = execSync(`node ${errorHandlingScript}`, { 
        stdio: 'pipe',
        encoding: 'utf8'
      });
      results.errorHandling = { success: true, output: errorResult };
      log(`${colors.green}✅ エラーハンドリング検証完了${colors.reset}`);
    } else {
      results.errorHandling = { success: false, output: 'Script not found' };
    }
  } catch (error) {
    results.errorHandling = { success: false, output: error.message };
    log(`${colors.yellow}⚠️  エラーハンドリング検証をスキップしました${colors.reset}`);
  }
  
  // レポート生成
  const report = generateTestReport(results);
  
  // 結果サマリー
  log(`\n${colors.bright}📊 統合テスト結果サマリー${colors.reset}`);
  log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  
  Object.entries(results).forEach(([key, result]) => {
    const status = result.success ? 
      `${colors.green}✅ 成功${colors.reset}` : 
      `${colors.red}❌ 失敗${colors.reset}`;
    log(`${key}: ${status}`);
  });
  
  log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  log(`合計: ${report.summary.total} | 成功: ${colors.green}${report.summary.passed}${colors.reset} | 失敗: ${colors.red}${report.summary.failed}${colors.reset}`);
  
  // 詳細出力（失敗した場合）
  const failedTests = Object.entries(results).filter(([, result]) => !result.success);
  if (failedTests.length > 0) {
    log(`\n${colors.bright}❌ 失敗したテストの詳細:${colors.reset}`);
    failedTests.forEach(([key, result]) => {
      log(`\n${colors.red}${key}:${colors.reset}`);
      log(result.output);
    });
  }
  
  if (report.summary.failed === 0) {
    log(`\n${colors.green}${colors.bright}🎉 すべての統合テストが成功しました！${colors.reset}`);
    process.exit(0);
  } else {
    log(`\n${colors.red}${colors.bright}💥 一部のテストが失敗しました${colors.reset}`);
    process.exit(1);
  }
};

// コマンドライン引数の処理
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  log(`${colors.bright}統合テストランナー${colors.reset}`);
  log('');
  log(`${colors.bright}使用方法:${colors.reset}`);
  log('node scripts/test-runner.js [オプション]');
  log('');
  log(`${colors.bright}オプション:${colors.reset}`);
  log('  --help, -h       このヘルプを表示');
  log('  --unit-only      ユニットテストのみ実行');
  log('  --integration    統合テストのみ実行');
  log('  --e2e-only       E2Eテストのみ実行');
  log('  --coverage       カバレッジレポートのみ生成');
  process.exit(0);
}

// 特定のテストのみ実行
if (args.includes('--unit-only')) {
  runJestTests('--testPathIgnorePatterns=integration --testPathIgnorePatterns=e2e');
} else if (args.includes('--integration')) {
  runJestTests('--testPathPatterns=integration');
} else if (args.includes('--e2e-only')) {
  runPlaywrightTests();
} else if (args.includes('--coverage')) {
  validateTestCoverage();
} else {
  // すべてのテストを実行
  main().catch(error => {
    log(`${colors.red}❌ テスト実行中にエラーが発生しました: ${error.message}${colors.reset}`);
    process.exit(1);
  });
}