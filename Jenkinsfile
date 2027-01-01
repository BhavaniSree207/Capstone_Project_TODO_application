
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
                sh 'node -v'
                sh 'npm -v'
                sh 'npm install'
            }
        }

        stage('Test') {
            steps {
                sh 'npm test --if-present'
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build --if-present'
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
