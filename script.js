
class ParkingMeter {

    #rates = [
        { price: 300, minutes: 120 },
        { price: 175, minutes: 60 },
        { price: 100, minutes: 0.1 }
    ];

    processPayment(amount) {

        const payment = Math.round(Number(amount) * 100);

    
        if (!Number.isFinite(payment) || payment < 100) {
            return {
                success: false,
                message: "Quantia inválida. Valor mínimo é R$ 1,00."
            };
        }

        const rate = this.#rates.find(rate => payment >= rate.price);

        const change = payment - rate.price;

        return {
            success: true,
            minutes: rate.minutes,
            change: change / 100
        };
    }
}


class ParkingTimer {

    constructor(minutes, onFinish, onTick) {
        this.duration = minutes * 60;
        this.remainingSeconds = this.duration;
        this.endTime = null;
        this.interval = null;
        this.onFinish = onFinish;
        this.onTick = onTick;
    }

    start() {
        this.stop();

        this.endTime = Date.now() + this.duration * 1000;

        this.updateTimer();

        this.interval = setInterval(() => {
            this.updateTimer();
        }, 1000);
    }

    updateTimer() {
        this.remainingSeconds = Math.max(
            0,
            Math.ceil((this.endTime - Date.now()) / 1000)
        );

        this.onTick(this.remainingSeconds);

        if (this.remainingSeconds <= 0) {
            this.stop();
            this.onFinish();
        }
    }

    stop() {
        clearInterval(this.interval);
        this.interval = null;
    }
}


const meter = new ParkingMeter();

const form = document.getElementById("parkingForm");
const amountInput = document.getElementById("amount");

const message = document.getElementById("message");
const resultSection = document.getElementById("resultSection");
const parkingDuration = document.getElementById("parkingDuration");
const changeDisplay = document.getElementById("change");

const timerSection = document.getElementById("timerSection");
const timerDisplay = document.getElementById("timer");

const expiredPopup = document.getElementById("expiredPopup");

let parkingTimer = null;

expiredPopup.addEventListener("close", function() {
    timerSection.hidden = true;
});

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const amount = amountInput.value;

    const paymentResult = meter.processPayment(amount);

    if (!paymentResult.success) {
        message.textContent = paymentResult.message;
        resultSection.hidden = true;
        timerSection.hidden = true;
        return;
    }

    if (parkingTimer && parkingTimer.interval !== null) return;

    // Stop any previous countdown.
    if (parkingTimer) {
        parkingTimer.stop();
    }

    message.textContent = "";

    const formattedChange = paymentResult.change.toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );

    parkingDuration.textContent = paymentResult.minutes + " minutes";
    changeDisplay.textContent = formattedChange;

    resultSection.hidden = false;
    timerSection.hidden = false;

    parkingTimer = new ParkingTimer(

        paymentResult.minutes,

        function() {
            expiredPopup.showModal();
        },

        function(seconds) {

          const hours = Math.floor(seconds / 3600);

          const minutes = Math.floor((seconds % 3600) / 60);

          const remainingSeconds = seconds % 60;

            timerDisplay.textContent =
              String(hours).padStart(2, "0") + ":" +
              String(minutes).padStart(2, "0") + ":" +
              String(remainingSeconds).padStart(2, "0");
        }
    );

    parkingTimer.start();
});

