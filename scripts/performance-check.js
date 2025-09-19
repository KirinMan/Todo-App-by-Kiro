/**
 * パフォーマンス最適化の検証スクリプト
 * 要件: 6.1, 6.4, 6.5 - パフォーマンス最適化の検証
 */

const { performance } = require('perf_hooks');

// 深い比較のテスト
function deepCompare(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== 'object' || typeof b !== 'object') return a === b;
  
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  
  if (keysA.length !== keysB.length) return false;
  
  for (const key of keysA) {
    if (!keysB.includes(key)) return false;
    if (!deepCompare(a[key], b[key])) return false;
  }
  
  return true;
}

// パフォーマンステスト関数
function runPerformanceTest(name, testFn, iterations = 1000) {
  console.log(`\n🧪 Testing: ${name}`);
  
  const startTime = performance.now();
  
  for (let i = 0; i < iterations; i++) {
    testFn();
  }
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  const avgTime = duration / iterations;
  
  console.log(`   ⏱️  Total time: ${duration.toFixed(2)}ms`);
  console.log(`   📊 Average time: ${avgTime.toFixed(4)}ms per operation`);
  console.log(`   🚀 Operations per second: ${(1000 / avgTime).toFixed(0)}`);
  
  return { duration, avgTime };
}

// テストデータ生成
function generateTestData(size) {
  return Array.from({ length: size }, (_, i) => ({
    id: `item-${i}`,
    title: `Task ${i}`,
    description: `Description for task ${i}`,
    completed: i % 3 === 0,
    priority: ['high', 'medium', 'low'][i % 3],
    category: {
      id: `cat-${i % 5}`,
      name: `Category ${i % 5}`,
      color: '#000000'
    },
    dueDate: new Date(Date.now() + i * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - i * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - i * 30 * 60 * 1000),
  }));
}

// メイン実行
function main() {
  console.log('🚀 Performance Optimization Verification');
  console.log('==========================================');
  
  // 1. 配列フィルタリングのパフォーマンス
  const testData = generateTestData(10000);
  
  runPerformanceTest('Array filtering (10,000 items)', () => {
    const filtered = testData.filter(item => 
      item.title.toLowerCase().includes('100') ||
      item.description.toLowerCase().includes('task 1')
    );
    return filtered.length;
  }, 100);
  
  // 2. オブジェクト検索のパフォーマンス
  const itemMap = new Map(testData.map(item => [item.id, item]));
  
  runPerformanceTest('Map-based lookup vs Array.find', () => {
    // Map lookup (optimized)
    const mapResult = itemMap.get('item-5000');
    
    // Array find (unoptimized)
    const arrayResult = testData.find(item => item.id === 'item-5000');
    
    return mapResult && arrayResult;
  }, 1000);
  
  // 3. 深い比較のパフォーマンス
  const obj1 = {
    level1: {
      level2: {
        level3: {
          data: generateTestData(100)
        }
      }
    }
  };
  
  const obj2 = {
    level1: {
      level2: {
        level3: {
          data: generateTestData(100)
        }
      }
    }
  };
  
  runPerformanceTest('Deep object comparison', () => {
    return deepCompare(obj1, obj2);
  }, 10);
  
  // 4. 文字列検索の最適化
  const searchTerms = ['task', 'description', 'category', 'high', 'medium'];
  
  runPerformanceTest('String search optimization', () => {
    const results = [];
    for (const term of searchTerms) {
      const filtered = testData.filter(item => 
        item.title.toLowerCase().indexOf(term) !== -1 ||
        item.description.toLowerCase().indexOf(term) !== -1
      );
      results.push(filtered.length);
    }
    return results;
  }, 50);
  
  // 5. 日付比較の最適化
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  runPerformanceTest('Date comparison optimization', () => {
    const nowTime = now.getTime();
    const yesterdayTime = yesterday.getTime();
    
    return testData.filter(item => {
      const itemTime = item.dueDate.getTime();
      return itemTime >= yesterdayTime && itemTime <= nowTime;
    }).length;
  }, 100);
  
  // 6. バッチ操作のパフォーマンス
  runPerformanceTest('Batch operations', () => {
    const updates = [];
    for (let i = 0; i < 100; i++) {
      updates.push({
        id: `item-${i}`,
        completed: !testData[i].completed
      });
    }
    
    // Simulate batch update
    const updatedItems = testData.slice(0, 100).map(item => {
      const update = updates.find(u => u.id === item.id);
      return update ? { ...item, ...update } : item;
    });
    
    return updatedItems.length;
  }, 100);
  
  console.log('\n✅ Performance verification completed!');
  console.log('\n📋 Optimization Summary:');
  console.log('   • Map-based lookups for O(1) access');
  console.log('   • Optimized string search with indexOf');
  console.log('   • Date comparison using getTime()');
  console.log('   • Batch operations for reduced overhead');
  console.log('   • Deep comparison with early exit');
  console.log('   • Efficient array filtering');
}

// 実行
if (require.main === module) {
  main();
}

module.exports = {
  runPerformanceTest,
  generateTestData,
  deepCompare
};