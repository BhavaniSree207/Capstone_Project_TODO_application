
pipeline {
    agent {
    label 'docker-windows'
}

    environment {
        IMAGE = 'bhavanisree20/todo-app:v3'
        DOCKER_EXE = 'C:\\Users\\kmrug\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'
    }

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

        stage('Docker Build') {
            steps {
                bat '"%DOCKER_EXE%" build -t %IMAGE% .'
            }
        }

        stage('Docker Push') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds-new',
                        usernameVariable: 'DOCKER_USERNAME',
                        passwordVariable: 'DOCKER_PASSWORD'
                    )
                ]) {
                    powershell '''
                        $docker = $env:DOCKER_EXE

                        Write-Host "Logging into Docker Hub..."

                        $env:DOCKER_PASSWORD | & $docker login `
                            --username $env:DOCKER_USERNAME `
                            --password-stdin

                        if ($LASTEXITCODE -ne 0) {
                            throw "Docker Hub authentication failed"
                        }

                        Write-Host "Docker Hub login successful!"

                        Write-Host "Pushing Docker image..."

                        & $docker push $env:IMAGE

                        if ($LASTEXITCODE -ne 0) {
                            throw "Docker image push failed"
                        }

                        Write-Host "Docker image pushed successfully!"
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Todo App CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'Todo App pipeline failed. Check the console output.'
        }
    }
}
