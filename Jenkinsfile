pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
    }

    stages {
        stage('Checkout GitHub Code') {
            steps {
                deleteDir()
                checkout scm
            }
        }

        stage('Check Environment') {
            steps {
                bat 'node --version'
                bat 'npm --version'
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
                bat 'npx playwright install'
            }
        }

        stage('Run Cucumber Tests') {
            steps {
                echo "Selected Profile: ${params.PROFILE}"
                bat "npx cucumber-js -p ${params.PROFILE}"
            }
        }
    }

    post {
        always {
            archiveArtifacts(
                artifacts: 'reports/**/*,test-results/**/*',
                allowEmptyArchive: true
            )
            script {
                if (fileExists('reports/cucumber-report.json')) {
                    cucumber(
                        buildStatus: 'UNSTABLE',
                        reportTitle: 'FirstCry Automation Report',
                        jsonReportDirectory: 'reports',
                        fileIncludePattern: 'cucumber-report.json'
                    )
                } else {
                    echo 'Cucumber JSON report not found.'
                }
            }
        }

        success {
            echo 'Automation execution successful.'
        }

        failure {
            echo 'Automation execution failed. Check reports.'
        }
    }
}
