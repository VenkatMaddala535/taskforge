
pipeline {
    agent { label 'pipeline-agent' }

    options {
        skipDefaultCheckout(true)
    }

    environment {
        BACKEND_IMAGE  = "taskforge-backend"
        FRONTEND_IMAGE = "taskforge-frontend"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo 'TaskForge source code checked out'
            }
        }

        stage('Verify Source') {
            steps {
                sh '''
                    set -eu

                    test -f application/backend/app.py
                    test -f application/backend/requirements.txt
                    test -f application/backend/Dockerfile

                    test -f application/frontend/index.html
                    test -f application/frontend/Dockerfile

                    echo "Backend and frontend source files verified"
                '''
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    script {
                        def scannerHome = tool 'SonarScanner'

                        sh """
                            ${scannerHome}/bin/sonar-scanner \
                              -Dsonar.projectKey=taskforge \
                              -Dsonar.projectName=TaskForge \
                              -Dsonar.sources=application/backend,application/frontend \
                              -Dsonar.sourceEncoding=UTF-8 \
                              -Dsonar.exclusions=**/venv/**,**/__pycache__/**
                        """
                    }
                }
            }
        }

        stage('Build Backend Image') {
            steps {
                sh '''
                    docker build \
                        -t taskforge-backend:${BUILD_NUMBER} \
                        -t taskforge-backend:latest \
                        -f application/backend/Dockerfile \
                        application/backend
                '''
            }
        }

        stage('Build Frontend Image') {
            steps {
                sh '''
                    docker build \
                        -t taskforge-frontend:${BUILD_NUMBER} \
                        -t taskforge-frontend:latest \
                        -f application/frontend/Dockerfile \
                        application/frontend
                '''
            }
        }

        stage('Verify Docker Images') {
            steps {
                sh '''
                    docker images | grep taskforge
                '''
            }
        }

        stage('Verify AWS Access') {
            steps {
                sh '''
                    aws --version
                    aws sts get-caller-identity
                '''
            }
        }

        stage('Verify Docker Access') {
            steps {
                sh '''
                    docker --version
                    docker info
                '''
            }
        }

    }

    post {
        success {
            echo 'TaskForge CI pipeline completed successfully!'
        }

        failure {
            echo 'TaskForge CI pipeline failed. Check the stage logs.'
        }
    }
}
