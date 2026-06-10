# Gunicorn configuration file
import multiprocessing
import os

# Ensure logs directory exists
if not os.path.exists('logs'):
    os.makedirs('logs')

# Bind to 0.0.0.0:5000 (Bt-Panel might override this, but this is a good default)
bind = "0.0.0.0:5000"

# Number of workers
# Formula: (2 x num_cores) + 1
# For 2 vCPU, 5 workers is a theoretical max, but 3-4 is safer for limited RAM (4GB)
workers = 3

# Worker class
# 'sync' is default. 'gevent' is better for IO-bound apps (like OCR calls)
# To use gevent, you need to add 'gevent' to requirements.txt
# For simplicity, we stick to sync or threads
worker_class = "gunicorn.workers.sync.SyncWorker"
threads = 2

# Logging
accesslog = "./logs/access.log"
errorlog = "./logs/error.log"
loglevel = "info"
capture_output = True  # Capture stdout/stderr in error log

# App entry point
# This file is used by running: gunicorn -c gunicorn.conf.py app:app
