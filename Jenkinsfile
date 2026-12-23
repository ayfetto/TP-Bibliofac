
pipeline {
    agent any

    options {
        timeout(time: 15, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Installation') {
            steps {
                echo 'Installation des dependances Node.js'
                bat 'node --version'
                bat 'npm --version'
                bat 'npm ci'
            }
        }

        stage('Controles') {
            parallel {
                stage('Lint') {
                    steps {
                        echo 'Verification de la qualite du code'
                        bat 'npm run lint'
                    }
                }

                stage('Tests') {
                    steps {
                        echo 'Execution des tests'
                        bat 'npm test'
                    }
                    post {
                        always {
                            junit allowEmptyResults: true,
                                  testResults: 'reports/junit.xml'

                            archiveArtifacts(
                                allowEmptyArchive: true,
                                artifacts: 'coverage/lcov-report/**'
                            )
                        }
                    }
                }
            }
        }

        stage('Docker Diagnostic') {
    steps {
        echo 'Checking Docker access from Jenkins LocalSystem'

        bat 'whoami'

        script {
            def dockerExe = 'C:\\Users\\User\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'

            def cliStatus = bat(
                returnStatus: true,
                script: "\"${dockerExe}\" --version"
            )

            if (cliStatus != 0) {
                error('Docker CLI is not accessible from Jenkins')
            }

            def engineStatus = bat(
                returnStatus: true,
                script: "\"${dockerExe}\" -H npipe:////./pipe/dockerDesktopLinuxEngine version"
            )

            if (engineStatus != 0) {
                error('Jenkins cannot connect to Docker Desktop Engine')
            }

            echo 'Docker CLI and Engine are accessible from Jenkins'
        }
    }
}

        stage('Verification') {
            when {
                branch 'main'
            }
            steps {
                bat 'node --check src/app.js'
                bat 'node --check src/regles.js'
            }
        }
    }

    post {
        success {
            echo "Build reussi — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        failure {
            echo "Build echoue — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        always {
            echo "Fin du pipeline — ${env.BRANCH_NAME} #${env.BUILD_NUMBER}"
        }
    }
}
