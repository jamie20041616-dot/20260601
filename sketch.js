let video;
let scaleFactor = 1.1; // 放大 10%
let filterMode = 0;    // 濾鏡模式：0:原始, 1:黑白, 2:紅光, 3:負片
let btn;
let saveBtn;
let resetBtn;
let f1, f2, f3, f4; // 濾鏡按鈕
let brightnessSlider, contrastSlider;

function setup() {
  // 將畫布設為原始尺寸的 1.1 倍
  let canvasW = 640 * scaleFactor;
  let canvasH = 480 * scaleFactor;
  createCanvas(canvasW, canvasH);

  // 啟動攝影機
  video = createCapture(VIDEO);
  video.size(640, 480);
  
  // 隱藏原始攝影機畫面，我們只要自己畫出的畫面
  video.hide();
  noStroke();
  rectMode(CENTER); // 讓正方形也從中心點繪製，與圓形對齊

  // --- 濾鏡切換按鈕：統一靠左排列 ---
  let startY = 120;
  f1 = createButton('原始'); // 預設按鈕寬度約 60px
  f1.position(20, startY); 
  f1.style('transform', 'scale(1.1)');
  f1.style('transform-origin', 'top left');
  f1.mousePressed(() => { filterMode = 0; updateSliderColors(); });

  f2 = createButton('黑白');
  f2.position(20, startY + 40); 
  f2.style('transform', 'scale(1.1)');
  f2.style('transform-origin', 'top left');
  f2.mousePressed(() => { filterMode = 1; updateSliderColors(); });

  f3 = createButton('紅光');
  f3.position(20, startY + 80); 
  f3.style('transform', 'scale(1.1)');
  f3.style('transform-origin', 'top left');
  f3.mousePressed(() => { filterMode = 2; updateSliderColors(); });

  f4 = createButton('負片');
  f4.position(20, startY + 120); 
  f4.style('transform', 'scale(1.1)');
  f4.style('transform-origin', 'top left');
  f4.mousePressed(() => { filterMode = 3; updateSliderColors(); });

  // --- 功能按鈕：移至視窗底部 ---
  // 新增按鈕
  btn = createButton('操作說明');
  btn.position(20, windowHeight - 60); 
  btn.style('transform', 'scale(1.1)'); // 將按鈕放大 10%
  btn.style('transform-origin', 'bottom left'); 
  btn.mousePressed(() => {
    const filterNames = ["1.原始色彩", "2.黑白懷舊", "3.熱感紅光", "4.負片反轉"];
    const currentName = filterNames[filterMode];
    alert("【 互動操作指南 】\n\n目前濾鏡模式：" + currentName + "\n\n1. 頂部按鈕：快速切換 4 種濾鏡\n2. 移動滑鼠：調整馬賽克解析度\n3. 左側滑桿：調整亮度與對比\n4. 長按畫面：將圓點瞬間變成方塊！");
  });

  // 新增儲存截圖按鈕
  saveBtn = createButton('儲存截圖'); // 假設按鈕寬度約 100px
  saveBtn.position(130, windowHeight - 60); 
  saveBtn.style('transform', 'scale(1.1)'); // 同樣放大 10%
  saveBtn.style('transform-origin', 'bottom left');
  saveBtn.mousePressed(() => {
    saveCanvas('my_mosaic_art', 'png'); // 儲存目前的畫布內容
  });

  // 新增重設按鈕
  resetBtn = createButton('重設狀態'); // 假設按鈕寬度約 100px
  resetBtn.position(240, windowHeight - 60); 
  resetBtn.style('transform', 'scale(1.1)'); // 同樣放大 10%
  resetBtn.style('transform-origin', 'bottom left');
  resetBtn.mousePressed(() => {
    filterMode = 0; // 回到原始色彩
    brightnessSlider.value(0); // 亮度歸零
    contrastSlider.value(1);   // 對比回到 1
    updateSliderColors();
  });

  // --- 滑桿組：靠右排列 ---
  createSpan('亮度').position(windowWidth - 100, 120).style('color', 'white'); 
  brightnessSlider = createSlider(-100, 100, 0);
  brightnessSlider.position(windowWidth - 100, 145);
  brightnessSlider.style('appearance', 'slider-vertical');
  brightnessSlider.size(20, 100);

  createSpan('對比').position(windowWidth - 50, 120).style('color', 'white'); 
  contrastSlider = createSlider(0, 3, 1, 0.1);
  contrastSlider.position(windowWidth - 50, 145);
  contrastSlider.style('appearance', 'slider-vertical');
  contrastSlider.size(20, 100);

  updateSliderColors(); // 初始化顏色
}

function draw() {
  background('#66B3FF');
  
  video.loadPixels();

  // 【修正關鍵】檢查攝影機像素是否已經載入，避免在未準備好時進行運算
  if (video.pixels.length === 0) {
    return;
  }

  // 教學重點：動態調整取樣間隔 (Step Size)
  // 根據滑鼠 X 座標改變，滑鼠越往右，點越大，畫面越模糊
  let stepSize = floor(map(mouseX, 0, width, 5, 50));
  stepSize = constrain(stepSize, 5, 50);

  // 取得滑桿目前的數值
  let bVal = brightnessSlider.value();
  let cVal = contrastSlider.value();

  // 雙層迴圈遍歷影像像素
  for (let y = 0; y < video.height; y += stepSize) {
    for (let x = 0; x < video.width; x += stepSize) {
      
      // 實作鏡像處理：反轉 X 軸抓取像素
      let mirroredX = video.width - x - 1;
      let index = (mirroredX + y * video.width) * 4;
      
      let r = video.pixels[index];
      let g = video.pixels[index + 1];
      let b = video.pixels[index + 2];

      // 手動調整亮度和對比度 (公式：(顏色 - 128) * 對比 + 128 + 亮度)
      r = constrain((r - 128) * cVal + 128 + bVal, 0, 255);
      g = constrain((g - 128) * cVal + 128 + bVal, 0, 255);
      b = constrain((b - 128) * cVal + 128 + bVal, 0, 255);

      // 計算亮度 (取 RGB 平均值)
      let brightnessValue = (r + g + b) / 3;
      // 將亮度對應到圓形的大小：亮度越高 (255)，圓越大 (stepSize)
      let dynamicSize = map(brightnessValue, 0, 255, 0, stepSize);

      // 根據 filterMode 改變顏色計算方式
      if (filterMode === 1) {
        // 黑白模式：取 RGB 的平均值
        let avg = (r + g + b) / 3;
        fill(avg);
      } else if (filterMode === 2) {
        // 紅光模式：強調紅色，減少其他顏色
        fill(r + 50, g * 0.2, b * 0.2);
      } else if (filterMode === 3) {
        // 負片模式：色彩反轉
        fill(255 - r, 255 - g, 255 - b);
      } else {
        // 原始模式
        fill(r, g, b);
      }
      
      // 【互動升級】滑鼠按住時畫正方形，放開時畫圓形
      if (mouseIsPressed) {
        rect(x * scaleFactor, y * scaleFactor, dynamicSize * scaleFactor, dynamicSize * scaleFactor);
      } else {
        circle(x * scaleFactor, y * scaleFactor, dynamicSize * scaleFactor);
      }
    }
  }

  // --- 攝影機 DV 介面效果 ---
  push(); // 開始保護樣式
  
  // 1. 左上角：閃爍紅點與 REC 字樣
  noStroke();
  // 利用 frameCount 達成每秒閃爍一次的視覺效果
  if (frameCount % 60 < 30) {
    fill(255, 0, 0); // 紅色
    circle(40, 40, 16);
  }
  fill(255); // 白色文字
  textSize(22);
  textAlign(LEFT, CENTER);
  text("REC", 60, 40);
  
  // 2. 左下角：目前的系統日期與時間
  textAlign(LEFT, BOTTOM);
  let dateStr = year() + "/" + nf(month(), 2) + "/" + nf(day(), 2);
  let timeStr = nf(hour(), 2) + ":" + nf(minute(), 2) + ":" + nf(second(), 2);
  text(dateStr + "  " + timeStr, 20, height - 20);

  // 3. 四個角落的 L 型邊框（增加攝影機觀景窗的感覺）
  stroke(255);
  strokeWeight(2);
  noFill();
  let edge = 20; // 邊距
  let len = 30;  // 線條長度
  // 左上
  line(edge, edge, edge + len, edge); line(edge, edge, edge, edge + len);
  // 右上
  line(width - edge, edge, width - edge - len, edge); line(width - edge, edge, width - edge, edge + len);
  // 左下
  line(edge, height - edge, edge + len, height - edge); line(edge, height - edge, edge, height - edge - len);
  // 右下
  line(width - edge, height - edge, width - edge - len, height - edge); line(width - edge, height - edge, width - edge, height - edge - len);

  pop(); // 恢復樣式，確保不影響下一幀的馬賽克繪製
}

function windowResized() {
  // 當瀏覽器視窗大小改變時，自動調整畫布
  resizeCanvas(windowWidth, windowHeight);
}

function keyPressed() {
  // 優化：直接使用數字鍵切換
  if (key === '1') filterMode = 0;
  else if (key === '2') filterMode = 1;
  else if (key === '3') filterMode = 2;
  else if (key === '4') filterMode = 3;
  else if (key === ' ') {
    filterMode = (filterMode + 1) % 4;
  } else {
    return; // 按到其他鍵則不執行更新
  }
  
  updateSliderColors();
}

function updateSliderColors() {
  let col;
  if (filterMode === 1) {
    col = '#888888'; // 黑白模式 -> 灰色
  } else if (filterMode === 2) {
    col = '#ff0000'; // 紅光模式 -> 紅色
  } else if (filterMode === 3) {
    col = '#00ffff'; // 負片模式 -> 青色 (反轉感)
  } else {
    col = '#ffffff'; // 原始模式 -> 白色
  }
  
  // 使用 CSS accent-color 同步更新滑桿顏色
  brightnessSlider.style('accent-color', col);
  contrastSlider.style('accent-color', col);
}