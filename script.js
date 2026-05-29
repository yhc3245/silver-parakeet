function $(id) {
  return document.getElementById(id);
}

function calculateMetrics() {
  const gender = $('gender').value;
  const age = Number($('age').value);
  const height = Number($('height').value);
  const weight = Number($('weight').value);
  const activity = Number($('activity-level').value);
  if (!age || !height || !weight) return;

  const bmi = weight / Math.pow(height / 100, 2);
  const bmiText = bmi < 18.5 ? '偏瘦' : bmi < 24 ? '标准' : bmi < 28 ? '偏重' : '肥胖';
  const bmr = gender === 'male'
    ? 66 + 13.7 * weight + 5 * height - 6.8 * age
    : 655 + 9.6 * weight + 1.8 * height - 4.7 * age;
  const tdee = bmr * activity;
  const goal = $('goal').value;

  $('bmi-value').textContent = bmi.toFixed(1);
  $('bmi-status').textContent = bmiText;
  $('bmr-value').textContent = `${Math.round(bmr)} kcal`;
  $('tdee-value').textContent = `${Math.round(tdee)} kcal`;

  let targetCals = tdee;
  let note = '';
  if (goal === 'cut') {
    targetCals = Math.round(tdee - 450);
    note = '建议每日略减脂控制热量';
  } else if (goal === 'gain') {
    targetCals = Math.round(tdee + 300);
    note = '建议每天适当热量盈余';
  } else {
    targetCals = Math.round(tdee);
    note = '保持稳定热量，强化线条';
  }

  $('target-cals').textContent = `${targetCals} kcal`;
  $('target-note').textContent = note;
  $('goal-badge').textContent = goal === 'cut' ? '减脂' : goal === 'gain' ? '增肌' : '塑形';
  $('energy-badge').textContent = `${Math.round(targetCals)} kcal`;
  renderPlan(goal);
  renderMealSuggestions(goal);
}

const plans = {
  cut: [
    { day: '周一', content: '徒手深蹲、俯卧撑、登山跑', detail: '3组×12/10/30秒，休息30秒' },
    { day: '周二', content: '快走/慢跑+核心平板', detail: '30分钟+3组×30秒' },
    { day: '周三', content: '哑铃弓步、臀桥、仰卧抬腿', detail: '3组×12/15/15，休息40秒' },
    { day: '周四', content: '间歇跑、侧平板', detail: '20分钟+3组×25秒' },
    { day: '周五', content: '哑铃硬拉、俯身划船、俄罗斯转体', detail: '3组×10/12/20' },
    { day: '周六', content: '动感单车/跳绳', detail: '30分钟，保持中高强度' },
    { day: '周日', content: '拉伸恢复、散步', detail: '30分钟，轻松恢复' }
  ],
  gain: [
    { day: '周一', content: '杠铃深蹲、卧推、硬拉', detail: '4组×8/8/8，休息60秒' },
    { day: '周二', content: '轻跑+核心卷腹', detail: '15分钟+3组×20' },
    { day: '周三', content: '哑铃推肩、引体向上、俯身划船', detail: '4组×8/6/10' },
    { day: '周四', content: '腿部恢复+拉伸', detail: '30分钟拉伸，附瑜伽' },
    { day: '周五', content: '卧推、深蹲、悬垂举腿', detail: '4组×8/8/12' },
    { day: '周六', content: '中等速度骑行', detail: '30分钟，保持稳定心率' },
    { day: '周日', content: '全身放松、轻度活动', detail: '30分钟散步' }
  ],
  shape: [
    { day: '周一', content: '深蹲、俯卧撑、平板支撑', detail: '3组×12/10/30秒' },
    { day: '周二', content: '快走/椭圆机+侧平板', detail: '25分钟+3组×25秒' },
    { day: '周三', content: '弓步蹲、俯身飞鸟、臀桥', detail: '3组×12/12/15' },
    { day: '周四', content: '动感单车/游泳', detail: '30分钟，轻中等强度' },
    { day: '周五', content: '硬拉、哑铃肩推、俄罗斯转体', detail: '3组×10/10/20' },
    { day: '周六', content: '快走+拉伸', detail: '35分钟，此次注重体感' },
    { day: '周日', content: '瑜伽恢复、深度拉伸', detail: '30分钟恢复' }
  ]
};

function renderPlan(goal) {
  const planList = plans[goal] || plans.shape;
  $('weekly-plan').innerHTML = planList.map(item => `
    <tr>
      <td>${item.day}</td>
      <td>${item.content}</td>
      <td>${item.detail}</td>
    </tr>
  `).join('');
}

const foodDatabase = {
  '鸡胸肉': { kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  '三文鱼': { kcal: 208, protein: 20, carbs: 0, fat: 13 },
  '牛肉': { kcal: 250, protein: 26, carbs: 0, fat: 17 },
  '燕麦': { kcal: 370, protein: 12, carbs: 66, fat: 7 },
  '糙米': { kcal: 130, protein: 2.7, carbs: 28, fat: 1 },
  '鸡蛋': { kcal: 155, protein: 13, carbs: 1.1, fat: 11 },
  '西兰花': { kcal: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  '牛油果': { kcal: 160, protein: 2, carbs: 9, fat: 15 },
  '豆腐': { kcal: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  '苹果': { kcal: 52, protein: 0.3, carbs: 14, fat: 0.2 }
};

function calcFood() {
  const name = $('food-name').value.trim();
  const weight = Number($('food-weight').value);
  const goal = $('goal').value;
  const resultArea = $('food-result');
  if (!name || !weight) {
    resultArea.innerHTML = '<p>请填写食物名称和重量。</p>';
    return;
  }
  const item = foodDatabase[name];
  if (!item) {
    resultArea.innerHTML = '<p>当前数据库未收录该食物，请尝试其他常见食材。</p>';
    return;
  }

  const factor = weight / 100;
  const kcal = Math.round(item.kcal * factor);
  const protein = Math.round(item.protein * factor);
  const carbs = Math.round(item.carbs * factor);
  const fat = Math.round(item.fat * factor);
  const adapt = evaluateFood(goal, item);

  resultArea.innerHTML = `
    <div><strong>${name} ${weight}g</strong></div>
    <div>热量：${kcal} kcal</div>
    <div>蛋白质：${protein} g</div>
    <div>碳水：${carbs} g</div>
    <div>脂肪：${fat} g</div>
    <div class="tag ${adapt === '适配' ? 'tag-good' : adapt === '谨慎' ? 'tag-warning' : 'tag-neutral'}">${adapt}</div>
  `;
}

function evaluateFood(goal, item) {
  if (goal === 'cut') {
    return item.fat <= 10 && item.protein >= 10 ? '适配' : '谨慎';
  }
  if (goal === 'gain') {
    return item.protein >= 15 && item.kcal >= 150 ? '适配' : '可搭配';
  }
  return item.protein >= 8 && item.fat <= 15 ? '适配' : '可搭配';
}

function renderMealSuggestions(goal) {
  const mealBox = $('meal-guidance');
  const suggestions = {
    cut: [
      { title: '早餐', detail: '燕麦+鸡蛋+青菜，控制碳水与高蛋白' },
      { title: '午餐', detail: '烤鸡胸+糙米+西兰花，低脂高饱腹' },
      { title: '晚餐', detail: '清蒸鱼+豆腐汤+蔬菜，轻量营养' }
    ],
    gain: [
      { title: '早餐', detail: '全麦面包+鸡蛋+牛油果，能量稳步提升' },
      { title: '午餐', detail: '牛肉/三文鱼+藜麦+时蔬，补充蛋白与复合碳水' },
      { title: '晚餐', detail: '鸡肉沙拉+红薯+豆腐，提供优质蛋白' }
    ],
    shape: [
      { title: '早餐', detail: '酸奶+坚果+水果，平衡蛋白与碳水' },
      { title: '午餐', detail: '鸡胸肉+糙米+蔬菜，轻松有型' },
      { title: '晚餐', detail: '三文鱼+西兰花+藜麦，塑形燃脂' }
    ]
  };
  const list = suggestions[goal] || suggestions.shape;
  mealBox.innerHTML = list.map(item => `
    <div class="meal-card">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </div>
  `).join('');
}

const exerciseLog = JSON.parse(localStorage.getItem('exerciseLog') || '[]');

function calcExercise() {
  const type = $('exercise-type').value;
  const sets = Number($('exercise-sets').value);
  const reps = Number($('exercise-reps').value);
  const weight = Number($('exercise-weight').value);
  const duration = Number($('exercise-duration').value);
  const distance = Number($('exercise-distance').value);
  const userWeight = Number($('weight').value);

  if (!sets || !reps || !duration) {
    $('exercise-result').innerHTML = '<p>请填写组数、次数和时长。</p>';
    return;
  }

  let calories = 0;
  if (type === 'run') {
    calories = distance > 0
      ? Math.round(userWeight * 1.03 * distance)
      : Math.round(duration * 9);
  } else if (type === 'machine') {
    calories = Math.round(sets * reps * (weight * 0.08) + duration * 6);
  } else {
    calories = Math.round(sets * reps * (userWeight * 0.05) + duration * 5);
  }

  calories = Math.max(calories, 30);
  const entry = {
    type,
    sets,
    reps,
    weight,
    duration,
    distance,
    calories,
    createdAt: Date.now()
  };
  exerciseLog.unshift(entry);
  localStorage.setItem('exerciseLog', JSON.stringify(exerciseLog.slice(0, 20)));

  $('exercise-result').innerHTML = `
    <div>单次消耗：<strong>${calories} kcal</strong></div>
    <div>类型：${type === 'run' ? '跑步' : type === 'machine' ? '器械训练' : '自重训练'}</div>
    <div>时长：${duration} 分钟 / 距离：${distance.toFixed(1)} km</div>
  `;
  renderExerciseLog();
}

function renderExerciseLog() {
  const logContainer = $('log-list');
  if (!exerciseLog.length) {
    logContainer.innerHTML = '<p class="muted">暂无运动记录</p>';
    updateSummary();
    return;
  }
  logContainer.innerHTML = exerciseLog.map(entry => `
    <div class="log-entry">
      <strong>${entry.type === 'run' ? '跑步' : entry.type === 'machine' ? '器械' : '自重'} · ${entry.calories} kcal</strong>
      <small>${entry.duration} 分钟 · ${entry.distance.toFixed(1)} km · ${new Date(entry.createdAt).toLocaleString()}</small>
    </div>
  `).join('');
  updateSummary();
}

function updateSummary() {
  const totalCalories = exerciseLog.reduce((sum, item) => sum + item.calories, 0);
  const totalTime = exerciseLog.reduce((sum, item) => sum + item.duration, 0);
  const totalDistance = exerciseLog.reduce((sum, item) => sum + item.distance, 0);
  $('daily-total-cal').textContent = `${totalCalories} kcal`;
  $('daily-total-time').textContent = `${totalTime} 分钟`;
  $('daily-total-distance').textContent = `${totalDistance.toFixed(1)} km`;
}

function init() {
  $('calculate-btn').addEventListener('click', calculateMetrics);
  $('food-calc-btn').addEventListener('click', calcFood);
  $('exercise-calc-btn').addEventListener('click', calcExercise);
  renderPlan('shape');
  renderMealSuggestions('shape');
  renderExerciseLog();
  calculateMetrics();
}

init();
