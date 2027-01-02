
pipeline {
    agent any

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

                $psi = New-Object System.Diagnostics.ProcessStartInfo
                $psi.FileName = $docker
                $psi.Arguments = "login --username $env:DOCKER_USERNAME --password-stdin"
                $psi.UseShellExecute = $false
                $psi.RedirectStandardInput = $true
                $psi.RedirectStandardOutput = $true
                $psi.RedirectStandardError = $true

                $process = New-Object System.Diagnostics.Process
                $process.StartInfo = $psi
                [void]$process.Start()

                $process.StandardInput.WriteLine($env:DOCKER_PASSWORD)
                $process.StandardInput.Close()

                $output = $process.StandardOutput.ReadToEnd()
                $errorOutput = $process.StandardError.ReadToEnd()

                $process.WaitForExit()

                if ($process.ExitCode -ne 0) {
                    Write-Error "Docker login failed. $errorOutput"
                    exit 1
                }

                Write-Host "Docker Hub login successful!"

                & $docker push $env:IMAGE

                if ($LASTEXITCODE -ne 0) {
                    exit 1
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
