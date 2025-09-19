#!/usr/bin/env node

/**
 * エラーハンドリング検証スクリプト
 * 要件: 全般的な品質保証 - エラーハンドリングテストの実装
 */

const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = (message, color = colors.reset) => {
  console.log(`${color}${message}${colors.reset}`);
};

const checkErrorBoundaries = () => {
  log(`${colors.blue}🔍 Error Boundary の実装をチェック中...${colors.reset}`);
  
  const errorBoundaryFiles = [
    'components/providers/error-provider.tsx',
    'components/ui/error-boundary.tsx',
  ];
  
  let foundErrorBoundaries = 0;
  
  errorBoundaryFiles.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('componentDidCatch') || content.includes('getDerivedStateFromError')) {
        log(`${colors.green}✅ Error Boundary 発見: ${file}${colors.reset}`);
        foundErrorBoundaries++;
      }
    }
  });
  
  if (foundErrorBoundaries === 0) {
    log(`${colors.yellow}⚠️  Error Boundary が見つかりませんでした${colors.reset}`);
  }
  
  return foundErrorBoundaries > 0;
};

const checkErrorHandlingHooks = () => {
  log(`${colors.blue}🔍 エラーハンドリングフックをチェック中...${colors.reset}`);
  
  const hookFile = 'hooks/useErrorHandler.ts';
  
  if (fs.existsSync(hookFile)) {
    const content = fs.readFileSync(hookFile, 'utf8');
    
    const requiredMethods = ['handleError', 'clearError', 'hasError'];
    const foundMethods = requiredMethods.filter(method => content.includes(method));
    
    log(`${colors.green}✅ エラーハンドリングフック発見: ${foundMethods.length}/${requiredMethods.length} メソッド${colors.reset}`);
    
    return foundMethods.length === requiredMethods.length;
  }
  
  log(`${colors.yellow}⚠️  エラーハンドリングフックが見つかりませんでした${colors.reset}`);
  return false;
};

const checkStorageErrorHandling = () => {
  log(`${colors.blue}🔍 ストレージエラーハンドリングをチェック中...${colors.reset}`);
  
  const storageFiles = [
    'lib/storage.ts',
    'lib/store.ts',
  ];
  
  let hasErrorHandling = false;
  
  storageFiles.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('try') && content.includes('catch')) {
        log(`${colors.green}✅ ストレージエラーハンドリング発見: ${file}${colors.reset}`);
        hasErrorHandling = true;
      }
    }
  });
  
  if (!hasErrorHandling) {
    log(`${colors.yellow}⚠️  ストレージエラーハンドリングが見つかりませんでした${colors.reset}`);
  }
  
  return hasErrorHandling;
};

const checkErrorTests = () => {
  log(`${colors.blue}🔍 エラーハンドリングテストをチェック中...${colors.reset}`);
  
  const testDirs = [
    'hooks/__tests__',
    'components/__tests__',
    'lib/__tests__',
    'tests/integration',
    'tests/e2e',
  ];
  
  let errorTestCount = 0;
  
  testDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir, { recursive: true });
      files.forEach(file => {
        if (typeof file === 'string' && file.endsWith('.test.ts') || file.endsWith('.test.tsx') || file.endsWith('.spec.ts')) {
          const filePath = path.join(dir, file);
          if (fs.existsSync(filePath)) {
            const content = fs.readFileSync(filePath, 'utf8');
            if (content.includes('error') || content.includes('Error') || content.includes('throw')) {
              errorTestCount++;
            }
          }
        }
      });
    }
  });
  
  log(`${colors.green}✅ エラーハンドリングテスト発見: ${errorTestCount} ファイル${colors.reset}`);
  return errorTestCount > 0;
};

const checkValidationErrorHandling = () => {
  log(`${colors.blue}🔍 バリデーションエラーハンドリングをチェック中...${colors.reset}`);
  
  const validationFile = 'lib/validations.ts';
  
  if (fs.existsSync(validationFile)) {
    const content = fs.readFileSync(validationFile, 'utf8');
    
    if (content.includes('zod') || content.includes('schema') || content.includes('validate')) {
      log(`${colors.green}✅ バリデーションスキーマ発見${colors.reset}`);
      return true;
    }
  }
  
  log(`${colors.yellow}⚠️  バリデーションスキーマが見つかりませんでした${colors.reset}`);
  return false;
};

const generateErrorHandlingReport = (results) => {
  const reportPath = path.join(__dirname, '..', 'error-handling-report.json');
  const report = {
    timestamp: new Date().toISOString(),
    results,
    summary: {
      total: Object.keys(results).length,
      passed: Object.values(results).filter(Boolean).length,
      failed: Object.values(results).filter(r => !r).length,
    },
  };
  
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  log(`${colors.cyan}📊 エラーハンドリングレポートを生成しました: ${reportPath}${colors.reset}`);
  
  return report;
};

const main = () => {
  log(`${colors.bright}${colors.cyan}🛡️  エラーハンドリング検証開始${colors.reset}`);
  log(`${colors.cyan}実行時刻: ${new Date().toLocaleString('ja-JP')}${colors.reset}`);
  
  const results = {
    errorBoundaries: checkErrorBoundaries(),
    errorHandlingHooks: checkErrorHandlingHooks(),
    storageErrorHandling: checkStorageErrorHandling(),
    errorTests: checkErrorTests(),
    validationErrorHandling: checkValidationErrorHandling(),
  };
  
  const report = generateErrorHandlingReport(results);
  
  log(`\n${colors.bright}📊 エラーハンドリング検証結果${colors.reset}`);
  log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  
  Object.entries(results).forEach(([key, value]) => {
    const status = value ? 
      `${colors.green}✅ 実装済み${colors.reset}` : 
      `${colors.red}❌ 未実装${colors.reset}`;
    log(`${key}: ${status}`);
  });
  
  log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  log(`合計: ${report.summary.total} | 実装済み: ${colors.green}${report.summary.passed}${colors.reset} | 未実装: ${colors.red}${report.summary.failed}${colors.reset}`);
  
  if (report.summary.passed === report.summary.total) {
    log(`\n${colors.green}${colors.bright}🎉 すべてのエラーハンドリングが実装されています！${colors.reset}`);
    process.exit(0);
  } else {
    log(`\n${colors.yellow}${colors.bright}⚠️  一部のエラーハンドリングが未実装です${colors.reset}`);
    process.exit(1);
  }
};

if (require.main === module) {
  main();
}

module.exports = {
  checkErrorBoundaries,
  checkErrorHandlingHooks,
  checkStorageErrorHandling,
  checkErrorTests,
  checkValidationErrorHandling,
};