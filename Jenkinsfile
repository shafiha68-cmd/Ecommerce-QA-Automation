pipeline {

    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
        disableConcurrentBuilds()
    }

    parameters {
        choice(
            name: 'TEST_SUITE',
            choices: ['all', 'smoke', 'regression'],
            description: 'Select test suite'
        )
    }

    environment {
        CI = 'true'
    }

    stages {

        stage('Checkout GitHub Repository') {
            steps {
                checkout scm
            }
        }

        stage('Verify Environment') {
            steps {
                bat 'node -v'
                bat 'npm -v'
                bat 'git --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Install Playwright Browsers') {
            steps {
                bat 'npx playwright install chromium firefox webkit'
            }
        }

        stage('TypeScript Validation') {
            steps {
                bat 'npm run typecheck'
            }
        }

        stage('Execute Playwright Tests') {
            steps {
                script {
                    if (params.TEST_SUITE == 'smoke') {
                        bat 'npm run test:smoke'
                    } else if (params.TEST_SUITE == 'regression') {
                        bat 'npm run test:regression'
                    } else {
                        bat 'npm test'
                    }
                }
            }
        }
    }

    post {

        always {

            archiveArtifacts(
                artifacts: 'playwright-report/**,test-results/**,allure-results/**,reports/**',
                allowEmptyArchive: true
            )

            junit(
                testResults: 'reports/junit-results.xml',
                allowEmptyResults: true
            )
        }

        success {
            echo 'Playwright execution successful'
        }

        failure {
            echo 'Execution failed. Review Jenkins console output.'
        }
    }
}
