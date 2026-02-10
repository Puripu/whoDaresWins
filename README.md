# Who Dares Wins - Party Game

An anonymous party game of tough questions and suspenseful reveals. Play with standard Yes/No rules or create custom multiple-choice challenges.

## Features
- **Two Game Modes**:
    - **Standard**: Classic Yes or No voting.
    - **Custom**: Multiple choice questions with 4 to 6 custom answers.
- **Dynamic Reveal Animation**: Visual bars with opposing oscillation and synchronized audio feedback.
- **Persistent Questions**: The question remains visible during voting to ensure clarity.
- **Anonymous Voting**: Immediate screen clearing to prevent peeking between players.
- **Responsive Design**: High-contrast, premium "party" aesthetic optimized for mobile browsers.
- **Synthesized Audio**: Procedural drumroll and reveal effects via Web Audio API.
- **Haptic Feedback**: Vibration support for mobile devices.

## Getting Started

### Web Version (Recommended)
Optimized for mobile browsers and immediate play in a local network.

1.  **Navigate to the project directory**:
    ```bash
    cd whoDaresWins
    ```
2.  **Start the server**:
    ```bash
    python3 server.py
    ```
3.  **Access the game**:
    - On the host machine: Open `http://localhost:8000`
    - For other players: Open `http://[YOUR-IP-ADDRESS]:8000` on a mobile browser.
    - *Tip: Ensure all devices are on the same Wi-Fi network.*

### Kivy Version (Android/Desktop)
1.  **Create a virtual environment**:
    ```bash
    python3 -m venv venv
    ```
2.  **Install dependencies**:
    ```bash
    source venv/bin/activate  # On Linux/macOS
    pip install kivy
    ```
3.  **Run the app**:
    ```bash
    python main.py
    ```

## Development
Built with:
- **Web Layer**: HTML5, Vanilla CSS3 (Glassmorphism), JavaScript (ES6+).
- **Audio**: Web Audio API (Synthesized).
- **Python Layer**: Kivy framework (for cross-platform targets).
- **Networking**: Simple Python HTTP server with CORS enabled for local hosting.
