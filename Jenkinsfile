
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'node -v'
                bat 'npm -v'
                bat 'npm install'
            }
        }

        stage('Test') {
    steps {
        echo 'No automated test cases configured yet. Skipping tests.'
    }
}

        stage('Build') {
            steps {
                bat 'npm run build --if-present'
            }
        }
    }

    post {
        success {
            echo 'Todo App pipeline completed successfully!'
        }
        failure {
            echo 'Todo App pipeline failed. Check the console output.'
        }
    }
}
