from kivy.app import App
from kivy.lang import Builder
from kivy.uix.screenmanager import ScreenManager, Screen
from kivy.properties import StringProperty, NumericProperty, ListProperty
from kivy.clock import Clock
from kivy.animation import Animation
import random

class HostScreen(Screen):
    def start_game(self):
        question = self.ids.question_input.text
        if question.strip():
            self.manager.game_data['question'] = question
            self.manager.game_data['yes_votes'] = 0
            self.manager.game_data['no_votes'] = 0
            self.manager.game_data['total_votes'] = 0
            self.manager.current = 'voting'
            self.ids.question_input.text = ""

class VotingScreen(Screen):
    pass_to_next = StringProperty("false") # Using string for easier KV binding

    def vote(self, choice):
        if choice == 'YES':
            self.manager.game_data['yes_votes'] += 1
        else:
            self.manager.game_data['no_votes'] += 1
        
        self.manager.game_data['total_votes'] += 1
        
        # Action for the visual confirmation (glow effect in KV)
        # Then switch to pass-to-next state after 0.5s
        Clock.schedule_once(self.show_pass_message, 0.5)

    def show_pass_message(self, dt):
        self.pass_to_next = "true"

    def next_player(self):
        self.pass_to_next = "false"

    def finish_voting(self):
        self.manager.current = 'reveal'

class RevealScreen(Screen):
    reveal_text = StringProperty("3")
    final_result = StringProperty("")
    
    def on_enter(self):
        self.start_reveal_animation()

    def start_reveal_animation(self):
        self.final_result = ""
        self.reveal_text = "..."
        # Suspenseful animation: spin through numbers for 3 seconds
        self.animation_step = 0
        Clock.schedule_interval(self.update_spinner, 0.1)
        Clock.schedule_once(self.show_final_tally, 3.0)

    def update_spinner(self, dt):
        options = ["YES", "NO", "?", "!", str(random.randint(0, 99))]
        self.reveal_text = random.choice(options)

    def show_final_tally(self, dt):
        Clock.unschedule(self.update_spinner)
        yes = self.manager.game_data['yes_votes']
        total = self.manager.game_data['total_votes']
        self.reveal_text = f"{yes}"
        self.final_result = f"out of {total} said YES"

class WindowManager(ScreenManager):
    game_data = {
        'question': "",
        'yes_votes': 0,
        'no_votes': 0,
        'total_votes': 0
    }

class WhoDaresWinsApp(App):
    def build(self):
        return Builder.load_file('style.kv')

if __name__ == '__main__':
    WhoDaresWinsApp().run()
