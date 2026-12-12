// Automatic Water Dispenser System
// Board: Arduino Uno | Library: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

// ---- Pin definitions ----
const int IR_PIN     = 2;   // LOW when container detected
const int FLOAT_PIN  = 3;   // LOW when water present (INPUT_PULLUP)
const int BUTTON_PIN = 4;   // LOW when pressed (INPUT_PULLUP)
const int RELAY_PIN  = 7;   // active-low relay module
const int GREEN_LED  = 8;
const int RED_LED    = 9;
const int BUZZER     = 10;

// ---- Settings ----
const unsigned int volumes[] = {100, 200, 250, 500};  // mL
const byte NUM_VOLUMES = 4;
const float FLOW_ML_PER_S = 17.3;        // from calibration
const unsigned long DETECT_MS = 500;     // debounce time
byte volIndex = 1;                       // default 200 mL

void pumpOn()  { digitalWrite(RELAY_PIN, LOW);  }
void pumpOff() { digitalWrite(RELAY_PIN, HIGH); }
bool tankHasWater() { return digitalRead(FLOAT_PIN) == LOW; }
bool irSeesObject() { return digitalRead(IR_PIN) == LOW; }

void show(const char* l1, const char* l2) {
  lcd.clear();
  lcd.setCursor(0, 0); lcd.print(l1);
  lcd.setCursor(0, 1); lcd.print(l2);
}

void beep(int ms) {
  digitalWrite(BUZZER, HIGH); delay(ms); digitalWrite(BUZZER, LOW);
}

void showReady() {
  lcd.setCursor(0, 0); lcd.print("READY           ");
  lcd.setCursor(0, 1);
  lcd.print("Volume: "); lcd.print(volumes[volIndex]); lcd.print(" mL  ");
}

void handleButton() {
  if (digitalRead(BUTTON_PIN) == LOW) {
    delay(30);                                   // debounce
    if (digitalRead(BUTTON_PIN) == LOW) {
      volIndex = (volIndex + 1) % NUM_VOLUMES;
      beep(40);
      while (digitalRead(BUTTON_PIN) == LOW) { } // wait for release
    }
  }
}

// true if an object stays in front of the IR sensor for DETECT_MS
bool containerDetected() {
  if (!irSeesObject()) return false;
  unsigned long t0 = millis();
  while (millis() - t0 < DETECT_MS) {
    if (!irSeesObject()) return false;
  }
  return true;
}

void dispense() {
  unsigned long runTime =
      (unsigned long)((volumes[volIndex] / FLOW_ML_PER_S) * 1000.0);

  show("DISPENSING...", "");
  pumpOn();

  unsigned long start = millis();
  bool stoppedEarly = false;

  while (millis() - start < runTime) {
    if (!irSeesObject() || !tankHasWater()) {    // safety checks
      stoppedEarly = true;
      break;
    }
  }

  pumpOff();

  if (stoppedEarly) {
    show("STOPPED", "Check container");
    beep(300);
  } else {
    show("DONE", "Take your water");
    beep(150); delay(100); beep(150);
  }
}

void waitForRemoval() {
  while (irSeesObject()) { delay(100); }
  delay(300);
}

void setup() {
  pinMode(IR_PIN, INPUT);
  pinMode(FLOAT_PIN, INPUT_PULLUP);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(GREEN_LED, OUTPUT);
  pinMode(RED_LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);

  pumpOff();                                     // safe default

  lcd.init();
  lcd.backlight();
  show("AUTO WATER", "DISPENSER");
  delay(1500);
}

void loop() {
  handleButton();

  if (!tankHasWater()) {                         // dry-run protection
    pumpOff();
    digitalWrite(GREEN_LED, LOW);
    digitalWrite(RED_LED, HIGH);
    show("REFILL TANK", "Pump disabled");
    delay(300);
    return;
  }

  digitalWrite(RED_LED, LOW);
  digitalWrite(GREEN_LED, HIGH);
  showReady();

  if (containerDetected()) {
    dispense();
    waitForRemoval();
  }
}
