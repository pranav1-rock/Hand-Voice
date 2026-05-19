import cv2
import mediapipe as mp
import pyautogui
import math
from time import sleep

class GestureEngine:
    def __init__(self):
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            min_detection_confidence=0.7, 
            min_tracking_confidence=0.7
        )
        self.mp_draw = mp.solutions.drawing_utils
        self.screen_width, self.screen_height = pyautogui.size()
        
    def detect_gesture(self, frame):
        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.hands.process(rgb_frame)
        
        if results.multi_hand_landmarks:
            for hand_landmarks in results.multi_hand_landmarks:
                # Get Index and Thumb coordinates
                idx_x, idx_y = hand_landmarks.landmark[8].x, hand_landmarks.landmark[8].y
                thumb_x, thumb_y = hand_landmarks.landmark[4].x, hand_landmarks.landmark[4].y
                
                # Calculate Distance for Pinch (Click)
                dist = math.hypot(idx_x - thumb_x, idx_y - thumb_y)
                
                # Map to screen
                screen_x = int(idx_x * self.screen_width)
                screen_y = int(idx_y * self.screen_height)
                
                return {
                    "action": "pinch_click" if dist < 0.05 else "move",
                    "x": screen_x,
                    "y": screen_y
                }
        return None

    def execute_action(self, action_data):
        if action_data:
            if action_data["action"] == "move":
                pyautogui.moveTo(action_data["x"], action_data["y"], duration=0.1)
            elif action_data["action"] == "pinch_click":
                pyautogui.click()
                sleep(0.5) # debounce
