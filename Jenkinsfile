
pipeline {
    agent any

    options {
        timeout(time: 20, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {

        stage('Installation') {
            steps {
                echo 'Installation des dépendances Node.js'
                bat 'node --version'
                bat 'npm --version'
                bat 'npm ci'
            }
        }

        stage('Contrôles') {
            parallel {

                stage('Lint') {
                    steps {
                        echo 'Vérification de la qualité du code'
                        bat 'npm run lint'
                    }
                }

                stage('Tests') {
                    steps {
                        echo 'Exécution des tests'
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

        stage('Build Application') {
            when {
                branch 'main'
            }
            steps {
                echo 'Construction de l application'
                bat 'npm run build'
            }
        }

        stage('Vérification') {
            when {
                branch 'main'
            }
            steps {
                echo 'Vérification du livrable'

                bat '''
                    if not exist package.json exit /b 1
                    echo Application Node.js valide
                '''
            }
        }
    }

    post {
        success {
            echo "Build réussi — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }

        failure {
            echo "Build échoué — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }

        always {
            echo "Fin du pipeline — ${env.BRANCH_NAME} #${env.BUILD_NUMBER}"
        }
    }
}
