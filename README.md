# TRUCKII

the strucuture of Truckii

addons\fleetpuls\
├── __init__.py              # loads the models folder
├── __manifest__.py          # app name, dependencies, list of data files
│
├── models\                  # DATA and LOGIC (Python)
│   ├── __init__.py          # imports every file below
│   ├── transit.py           # trips
│   ├── truck.py             # trucks and documents
│   ├── driver.py            # drivers and monthly ranking
│   ├── party.py             # external parties and their dues
│   ├── fuel.py              # diesel entries and pump payments
│   ├── expense.py           # salary, toll, office costs
│   ├── maintenance.py       # repairs, tyres, service
│   ├── payment.py           # money received, credit given
│   └── reminder.py          # EMI, insurance, permit dates
│
├── security\                # WHO can see and edit
│   └── ir.access.csv        # one access line for each model
│
├── views\                   # SCREENS (XML)
│   ├── transit_views.xml    # trip form, list, filters
│   ├── truck_views.xml
│   ├── driver_views.xml
│   ├── party_views.xml
│   ├── fuel_views.xml
│   ├── expense_views.xml
│   ├── maintenance_views.xml
│   ├── payment_views.xml
│   ├── reminder_views.xml
│   └── menus.xml            # app menu buttons (load last)
│
├── report\
│   └── invoice_report.xml   # trip invoice PDF
│
├── data\
│   └── cron.xml             # automatic jobs: reminders, ranking
│
├── controllers\
│   └── main.py              # map and AI chat requests
│
└── static\src\              # custom screens (OWL, JS, CSS)
    ├── dashboard\           # cards and charts
    ├── map\                 # Gujarat live map
    └── ai_chat\             # chat box
